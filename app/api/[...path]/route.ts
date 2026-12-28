import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/src/server/auth";
import { UserService } from "@/src/service/user-service";
import { ProductService } from "@/src/service/product-service";
import { CategoryService } from "@/src/service/category-service";
import { ShoppingCartService } from "@/src/service/shopping-cart-service";
import { TransactionService } from "@/src/service/transaction-service";
import { AdminService } from "@/src/service/admin-service";
import { ResponseError } from "@/src/error/response.error";
import { prismaClient } from "@/src/application/database";
import { google } from "googleapis";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { v2 as cloudinary } from "cloudinary";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Ctx = { params: { path: string[] } };
const json = (value: unknown, status = 200) => NextResponse.json(value, { status });
const data = (value: unknown) => ({ data: value });
async function handle(req: NextRequest, ctx: Ctx) {
  const p = "/" + (ctx.params.path || []).join("/"); const method = req.method; const url = new URL(req.url);
  let body: any = {};
  let uploadedFiles: File[] = [];
  if (method !== "GET" && method !== "HEAD") {
    if (req.headers.get("content-type")?.includes("multipart/form-data")) {
      const form = await req.formData();
      for (const [key, value] of form.entries()) {
        if (value instanceof File) { if (value.size) uploadedFiles.push(value); }
        else body[key] = value;
      }
      body.files = uploadedFiles;
    } else body = await req.json().catch(() => ({}));
  }
  const uploadImage = async (file: File) => {
    if (!process.env.CLOUD_NAME || !process.env.API_KEY || !process.env.API_SECRET) {
      throw new ResponseError(503, "Cloudinary is not configured. Set CLOUD_NAME, API_KEY, and API_SECRET.");
    }
    cloudinary.config({ cloud_name: process.env.CLOUD_NAME, api_key: process.env.API_KEY, api_secret: process.env.API_SECRET, secure: true });
    const buffer = Buffer.from(await file.arrayBuffer());
    const encoded = `data:${file.type || "application/octet-stream"};base64,${buffer.toString("base64")}`;
    try {
      const uploaded = await cloudinary.uploader.upload(encoded, { folder: "tegs-store" });
      return uploaded.secure_url;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown Cloudinary error";
      const httpCode =
        typeof error === "object" && error !== null && "http_code" in error
          ? error.http_code
          : undefined;
      console.error("Cloudinary profile image upload failed", { httpCode, message });
      if (httpCode === 403 || /\b403\b/.test(message)) {
        throw new ResponseError(
          502,
          "Cloudinary rejected the image upload (403). Check CLOUD_NAME, API_KEY, API_SECRET, and Cloudinary upload permissions."
        );
      }
      throw new ResponseError(502, "Cloudinary image upload failed. Check the server logs for details.");
    }
  };
  try {
    if (p === "/auth/google" && method === "GET") {
      if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) return json({ message: "Google OAuth credentials are not configured" }, 503);
      const oauth = new google.auth.OAuth2(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET, process.env.GOOGLE_CALLBACK_URL || `${process.env.FRONT_END_URL || "http://localhost:3000"}/api/auth/google/callback`);
      const authUrl = oauth.generateAuthUrl({ access_type: "offline", scope: ["https://www.googleapis.com/auth/userinfo.email", "https://www.googleapis.com/auth/userinfo.profile"] });
      return NextResponse.redirect(authUrl);
    }
    if (p === "/auth/google/callback" && method === "GET") {
      const code = url.searchParams.get("code");
      if (!code || !process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) return json({ message: "Google OAuth callback is not configured" }, 400);
      const oauth = new google.auth.OAuth2(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET, process.env.GOOGLE_CALLBACK_URL || `${process.env.FRONT_END_URL || "http://localhost:3000"}/api/auth/google/callback`);
      const { tokens } = await oauth.getToken(code); oauth.setCredentials(tokens);
      const profile = await google.oauth2({ auth: oauth, version: "v2" }).userinfo.get();
      const email = profile.data.email; const name = profile.data.name;
      if (!email || !name) return json({ message: "Google profile is incomplete" }, 400);
      const token = jwt.sign({ email }, process.env.JWT_SECRET || "dev-only-change-me", { expiresIn: "1h" });
      const user = await prismaClient.user.upsert({ where: { email }, update: { token }, create: { email, full_name: name, password: crypto.randomBytes(24).toString("hex"), token } });
      const target = new URL("/login", process.env.FRONT_END_URL || "http://localhost:3000"); target.searchParams.set("token", token);
      return NextResponse.redirect(target);
    }
    if (p === "/request-verification" && method === "POST") {
      const email = String(body.email || "").trim().toLowerCase();
      if (!email) return json({ message: "Email is required" }, 400);
      if (await prismaClient.user.findUnique({ where: { email } })) return json({ message: "Email is already registered" }, 400);
      if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) return json({ message: "SMTP is not configured. Set SMTP environment variables before requesting email verification." }, 503);
      const code = String(crypto.randomInt(100000, 999999));
      await prismaClient.emailVerification.upsert({ where: { email }, update: { code, createdAt: new Date(), verified: false, isRegistered: false }, create: { email, code } });
      const mailer = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: Number(process.env.SMTP_PORT || 587) === 465, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } });
      await mailer.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to: email, subject: "TEGS Store email verification", text: `Your verification code is: ${code}` });
      return json({ message: "Verification code sent" });
    }
    if (p === "/verify-email" && method === "POST") {
      const email = String(body.email || "").trim().toLowerCase(); const code = String(body.code || "");
      const verification = await prismaClient.emailVerification.findUnique({ where: { email } });
      if (!verification || verification.code !== code) return json({ message: "Invalid verification code" }, 400);
      if (verification.createdAt < new Date(Date.now() - 24 * 60 * 60 * 1000)) return json({ message: "Verification code expired" }, 400);
      await prismaClient.emailVerification.update({ where: { email }, data: { verified: true } });
      return json({ message: "Email verified successfully" });
    }
    if (p === "/users/register" && method === "POST") return json(data(await UserService.register(body)));
    if (p === "/users/login" && method === "POST") { const result: any = await UserService.login(body); const res = json(data(result)); if (result.token) res.cookies.set("token", result.token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 3600 }); return res; }
    if (p === "/admin/login" && method === "POST") { const result = await UserService.login(body, true); const res = json(data(result)); if (result.token) res.cookies.set("token", result.token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 3600 }); return res; }
    if (p === "/users/verify-email" && method === "POST") return json(data(await UserService.verifyEmail(body)));
    if (p === "/products" && method === "GET") return json(data(await ProductService.getAll()));
    const detail = p.match(/^\/product-detail\/(\d+)$/); if (detail && method === "GET") return json(data(await ProductService.get(Number(detail[1]))));
    if (p === "/search-products" && method === "GET") { const q = url.searchParams; const result = await ProductService.search({ product_name: q.get("product_name") || "", description: q.get("description") || "", category: { category_name: q.get("category_name") || "" }, min_price: q.has("min_price") ? Number(q.get("min_price")) : undefined, max_price: q.has("max_price") ? Number(q.get("max_price")) : undefined, sort: q.get("sort") || undefined, page: Number(q.get("page") || 1), limit: Number(q.get("limit") || 12) }); return json({ data: result.products, total: result.total, currentPage: Number(q.get("page") || 1), totalPages: Math.ceil(result.total / Number(q.get("limit") || 12)) }); }
    if (p === "/best-products" && method === "GET") return json(data(await ProductService.getBestProducts(Number(url.searchParams.get("limit")) || 10)));
    if (p === "/recommended-products" && method === "GET") return json(data(await ProductService.getRecommendedProducts(Number(url.searchParams.get("limit")) || 10)));
    const similar = p.match(/^\/products\/(\d+)\/similar$/); if (similar && method === "GET") return json(data(await ProductService.getSimilarProducts(Number(similar[1]))));
    const category = p.match(/^\/categories\/(.+)$/); if (category && method === "GET") return json(data(await CategoryService.get(decodeURIComponent(category[1]))));
    if (p === "/transaction/notification" && method === "POST") return json(data(await TransactionService.trxNotif(body)));
    const user = await getAuthenticatedUser(req); if (!user) return json({ message: "Unauthorized" }, 401);
    if (p.startsWith("/admin/")) {
      if (user.role !== "ADMIN") {
        return json({ message: "Forbidden: admin role required" }, 403);
      }

      if (p === "/admin/categories" && method === "GET") return json(data(await AdminService.listCategories()));
      if (p === "/admin/categories" && method === "POST") return json(data(await AdminService.createCategory(body)), 201);
      const categoryMatch = p.match(/^\/admin\/categories\/(\d+)$/);
      if (categoryMatch && method === "PATCH") return json(data(await AdminService.updateCategory(Number(categoryMatch[1]), body)));
      if (categoryMatch && method === "DELETE") return json(data(await AdminService.deleteCategory(Number(categoryMatch[1]))));

      if (p === "/admin/products" && method === "GET") return json(data(await AdminService.listProducts()));
      if (p === "/admin/products" && method === "POST") return json(data(await AdminService.createProduct(body)), 201);
      const productMatch = p.match(/^\/admin\/products\/(\d+)$/);
      if (productMatch && method === "PATCH") return json(data(await AdminService.updateProduct(Number(productMatch[1]), body)));
      if (productMatch && method === "DELETE") return json(data(await AdminService.deleteProduct(Number(productMatch[1]))));

      if (p === "/admin/users" && method === "GET") return json(data(await AdminService.listUsers()));
      if (p === "/admin/users" && method === "POST") return json(data(await AdminService.createUser(body)), 201);
      const userMatch = p.match(/^\/admin\/users\/(.+)$/);
      if (userMatch && method === "PATCH") return json(data(await AdminService.updateUser(decodeURIComponent(userMatch[1]), body)));
      if (userMatch && method === "DELETE") return json(data(await AdminService.deleteUser(decodeURIComponent(userMatch[1]))));

      if (p === "/admin/transactions" && method === "GET") return json(data(await AdminService.listTransactions()));
      const transactionMatch = p.match(/^\/admin\/transactions\/(.+)$/);
      if (transactionMatch && method === "GET") return json(data(await AdminService.getTransaction(decodeURIComponent(transactionMatch[1]))));

      return json({ message: "Admin endpoint not found", path: p }, 404);
    }
    if (p === "/users/current" && method === "GET") return json(data(await UserService.get(user)));
    if (p === "/users/current" && method === "PATCH") {
      const profileFile = uploadedFiles[0];
      const photo_profile = profileFile ? await uploadImage(profileFile) : undefined;
      return json(data(await UserService.update(user, { ...body, photo_profile })));
    }
    if (p === "/users/current" && method === "DELETE") { const result = await UserService.logout(user); const res = json(data(result)); res.cookies.delete("token"); return res; }
    if (p === "/shopping-cart" && method === "GET") return json(data(await ShoppingCartService.get(user)));
    if (p === "/shopping-cart" && method === "POST") return json(data(await ShoppingCartService.addToCart(user, body)));
    if (p === "/shopping-cart" && method === "PUT") return json(data(await ShoppingCartService.updateCartItem(user, body)));
    if (p === "/shopping-cart" && method === "DELETE") { await ShoppingCartService.removeItemFromCart(user, Number(body.product_id)); return json({ message: "Item removed successfully" }); }
    if (p === "/transaction" && method === "POST") return json(data(await TransactionService.createTransaction(user, body)));
    if (p === "/transaction" && method === "GET") return json(data(await TransactionService.getAllTransaction(user)));
    const trx = p.match(/^\/transaction\/([^/]+)$/); if (trx && method === "GET") return json(data(await TransactionService.getTransactionById(decodeURIComponent(trx[1]))));
    const productId = p.match(/^\/products\/(\d+)$/); if (productId && method === "PUT") { const image = uploadedFiles.length ? await Promise.all(uploadedFiles.map(uploadImage)) : undefined; return json(data(await ProductService.update(user, { ...body, image, id: Number(productId[1]) }))); } if (productId && method === "DELETE") return json(data(await ProductService.delete(user, Number(productId[1]))));
    if (p === "/products" && method === "POST") {
      const image = await Promise.all(uploadedFiles.map(uploadImage));
      const parsed = { ...body, image, stock: Number(body.stock), price: Number(body.price), rating: Number(body.rating || 0), category_id: Number(body.category_id), color: body.color ? JSON.parse(String(body.color)) : [], size: body.size ? JSON.parse(String(body.size)) : [], sales: Number(body.sales || 0), weight: Number(body.weight || 0) };
      return json(data(await ProductService.create(user, parsed)));
    }
    return json({ message: "Endpoint not found", path: p }, 404);
  } catch (error: any) { const status = error instanceof ResponseError ? error.status : 500; return json({ message: error?.message || "Internal server error" }, status); }
}
export const GET = handle; export const POST = handle; export const PUT = handle; export const PATCH = handle; export const DELETE = handle;
