import { Prisma } from "@prisma/client";
import bcrypt from "bcrypt";
import { z } from "zod";
import { prismaClient } from "../application/database";
import { ResponseError } from "../error/response.error";

const categorySchema = z.object({
  category_name: z.string().trim().min(1).max(100),
});

const productSchema = z.object({
  product_name: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1).max(100),
  stock: z.number().int().min(0),
  price: z.number().int().min(0),
  color: z.array(z.string().trim().min(1)),
  size: z.array(z.string().trim().min(1)),
  image: z.array(z.string().trim().min(1)),
  weight: z.number().int().min(0),
  category_id: z.number().int().positive(),
  rating: z.number().min(0).max(5).optional(),
  sales: z.number().int().min(0).optional(),
});

const userCreateSchema = z.object({
  email: z.string().trim().email().max(100),
  full_name: z.string().trim().min(1).max(100),
  password: z.string().min(8).max(100),
});

const userUpdateSchema = z.object({
  full_name: z.string().trim().min(1).max(100).optional(),
  password: z.string().min(8).max(100).optional(),
  phone_number: z.string().trim().max(100).nullable().optional(),
  street: z.string().trim().max(100).nullable().optional(),
  city: z.string().trim().max(100).nullable().optional(),
  province: z.string().trim().max(100).nullable().optional(),
  country: z.string().trim().max(100).nullable().optional(),
  postal_code: z.string().trim().max(100).nullable().optional(),
});

function parse<S extends z.ZodTypeAny>(schema: S, value: unknown): z.infer<S> {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new ResponseError(400, result.error.issues[0]?.message || "Invalid request data");
  }
  return result.data;
}

function isPrismaError(error: unknown, code: string): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
}

const safeUserSelect = {
  email: true,
  full_name: true,
  role: true,
  phone_number: true,
  photo_profile: true,
  street: true,
  city: true,
  province: true,
  country: true,
  postal_code: true,
} as const;

export class AdminService {
  static async listCategories() {
    return prismaClient.category.findMany({
      orderBy: { category_name: "asc" },
      include: { _count: { select: { products: true } } },
    });
  }

  static async createCategory(input: unknown) {
    const data = parse(categorySchema, input);
    if (!data.category_name) throw new ResponseError(400, "Category name is required");
    const existing = await prismaClient.category.findFirst({
      where: { category_name: { equals: data.category_name, mode: "insensitive" } },
    });
    if (existing) throw new ResponseError(409, "Category name already exists");
    return prismaClient.category.create({ data: { category_name: data.category_name } });
  }

  static async updateCategory(id: number, input: unknown) {
    const data = parse(categorySchema, input);
    if (!data.category_name) throw new ResponseError(400, "Category name is required");
    const existing = await prismaClient.category.findUnique({ where: { id } });
    if (!existing) throw new ResponseError(404, "Category not found");
    const duplicate = await prismaClient.category.findFirst({
      where: {
        id: { not: id },
        category_name: { equals: data.category_name, mode: "insensitive" },
      },
    });
    if (duplicate) throw new ResponseError(409, "Category name already exists");
    return prismaClient.category.update({ where: { id }, data });
  }

  static async deleteCategory(id: number) {
    const category = await prismaClient.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });
    if (!category) throw new ResponseError(404, "Category not found");
    if (category._count.products) {
      throw new ResponseError(409, "Move or delete this category's products before deleting it");
    }
    try {
      return await prismaClient.category.delete({ where: { id } });
    } catch (error) {
      if (isPrismaError(error, "P2003")) {
        throw new ResponseError(409, "Category has products and cannot be deleted");
      }
      throw error;
    }
  }

  static async listProducts() {
    return prismaClient.product.findMany({
      orderBy: { id: "desc" },
      include: { category: { select: { id: true, category_name: true } } },
    });
  }

  static async createProduct(input: unknown) {
    const data = parse(productSchema, input);
    try {
      return await prismaClient.product.create({
        data: {
          product_name: data.product_name,
          description: data.description,
          stock: data.stock,
          price: data.price,
          color: data.color,
          size: data.size,
          image: data.image,
          weight: data.weight,
          ...(data.rating !== undefined ? { rating: data.rating } : {}),
          ...(data.sales !== undefined ? { sales: data.sales } : {}),
          category: { connect: { id: data.category_id } },
        },
        include: { category: { select: { id: true, category_name: true } } },
      });
    } catch (error) {
      if (isPrismaError(error, "P2025")) throw new ResponseError(400, "Category not found");
      throw error;
    }
  }

  static async updateProduct(id: number, input: unknown) {
    const data = parse(productSchema.partial(), input);
    if (!Object.keys(data).length) throw new ResponseError(400, "Provide at least one product field to update");
    const { category_id, ...fields } = data;
    try {
      return await prismaClient.product.update({
        where: { id },
        data: {
          ...fields,
          ...(category_id ? { category: { connect: { id: category_id } } } : {}),
        },
        include: { category: { select: { id: true, category_name: true } } },
      });
    } catch (error) {
      if (isPrismaError(error, "P2025")) throw new ResponseError(404, "Product or category not found");
      throw error;
    }
  }

  static async deleteProduct(id: number) {
    try {
      return await prismaClient.product.delete({ where: { id } });
    } catch (error) {
      if (isPrismaError(error, "P2025")) throw new ResponseError(404, "Product not found");
      if (isPrismaError(error, "P2003")) {
        throw new ResponseError(409, "Product is referenced by an order or shopping cart and cannot be deleted");
      }
      throw error;
    }
  }

  static async listUsers() {
    return prismaClient.user.findMany({
      select: safeUserSelect,
      orderBy: { email: "asc" },
    });
  }

  static async createUser(input: unknown) {
    const data = parse(userCreateSchema, input);
    try {
      return await prismaClient.user.create({
        data: {
          email: data.email.toLowerCase(),
          full_name: data.full_name,
          password: await bcrypt.hash(data.password, 12),
        },
        select: safeUserSelect,
      });
    } catch (error) {
      if (isPrismaError(error, "P2002")) throw new ResponseError(409, "A user with this email already exists");
      throw error;
    }
  }

  static async updateUser(email: string, input: unknown) {
    const data = parse(userUpdateSchema, input);
    if (!Object.keys(data).length) throw new ResponseError(400, "Provide at least one user field to update");
    const { password, ...profile } = data;
    try {
      return await prismaClient.user.update({
        where: { email },
        data: {
          ...profile,
          ...(password ? { password: await bcrypt.hash(password, 12) } : {}),
        },
        select: safeUserSelect,
      });
    } catch (error) {
      if (isPrismaError(error, "P2025")) throw new ResponseError(404, "User not found");
      throw error;
    }
  }

  static async deleteUser(email: string) {
    const userEmail = email.trim();
    const user = await prismaClient.user.findUnique({
      where: { email: userEmail },
      include: {
        transactions: { select: { id: true }, take: 1 },
        shoppingCart: { select: { id: true, products: { select: { productId: true } } } },
      },
    });
    if (!user) throw new ResponseError(404, "User not found");
    if (user.role === "ADMIN") {
      throw new ResponseError(409, "Administrator accounts cannot be deleted here");
    }
    if (user.transactions.length) {
      throw new ResponseError(409, "Users with transaction history cannot be deleted");
    }

    await prismaClient.$transaction(async (transaction) => {
      if (user.shoppingCart) {
        await transaction.shoppingCartItem.deleteMany({
          where: { shoppingCartId: user.shoppingCart.id },
        });
        await transaction.shoppingCart.delete({ where: { id: user.shoppingCart.id } });
      }
      await transaction.user.delete({ where: { email: userEmail } });
    });

    return { email: userEmail };
  }

  static async listTransactions() {
    return prismaClient.transaction.findMany({
      orderBy: { createad_at: "desc" },
      select: {
        id: true,
        total: true,
        status: true,
        service_fee: true,
        delivery_details: true,
        customer_name: true,
        customer_email: true,
        payment_method: true,
        createad_at: true,
        updated_at: true,
        product: {
          select: { id: true, product_name: true, price: true, quantity: true },
        },
      },
    });
  }

  static async getTransaction(id: string) {
    const transaction = await prismaClient.transaction.findUnique({
      where: { id },
      select: {
        id: true,
        total: true,
        status: true,
        service_fee: true,
        delivery_details: true,
        customer_name: true,
        customer_email: true,
        payment_method: true,
        createad_at: true,
        updated_at: true,
        product: {
          select: { id: true, product_name: true, price: true, quantity: true, productId: true },
        },
      },
    });
    if (!transaction) throw new ResponseError(404, "Transaction not found");
    return transaction;
  }
}
