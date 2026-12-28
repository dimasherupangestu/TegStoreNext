import jwt from "jsonwebtoken";
import { prismaClient } from "@/src/application/database";
import type { User } from "@prisma/client";
export async function getAuthenticatedUser(request: Request): Promise<User | null> {
  const header = request.headers.get("authorization");
  const bearer = header?.startsWith("Bearer ") ? header.slice(7) : null;
  const cookieToken = request.headers.get("cookie")?.match(/(?:^|; )token=([^;]+)/)?.[1];
  const token = bearer || (cookieToken ? decodeURIComponent(cookieToken) : null);
  if (!token) return null;
  try { jwt.verify(token, process.env.JWT_SECRET || "dev-only-change-me"); return await prismaClient.user.findFirst({ where: { token } }); }
  catch { return null; }
}
