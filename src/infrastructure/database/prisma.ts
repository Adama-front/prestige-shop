import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const configuredPoolMax = Number(process.env.DATABASE_POOL_MAX);
const defaultPoolMax = process.env.NODE_ENV === "development" ? 5 : 1;
const poolMax = Number.isSafeInteger(configuredPoolMax) && configuredPoolMax > 0 && configuredPoolMax <= 20
  ? configuredPoolMax
  : defaultPoolMax;

const createPrismaClient = () => {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL n’est pas configurée.");
  }

  return new PrismaClient({
    adapter: new PrismaPg({ connectionString, max: poolMax })
  });
};

const globalForPrisma = globalThis as unknown as {
  prisma?: ReturnType<typeof createPrismaClient>;
};

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
