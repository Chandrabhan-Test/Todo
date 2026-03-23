import { PrismaClient } from "@/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

declare global {
  var prisma: PrismaClient | undefined;
}

const sqliteAdapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});

export const prisma =
  global.prisma ?? new PrismaClient({
    adapter: sqliteAdapter,
  });

if (process.env.NODE_ENV !== "production") global.prisma = prisma;
