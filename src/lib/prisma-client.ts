import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

/** Single place where Prisma is wired to Postgres via the `pg` driver adapter (no native engine binary). */
export function createPrisma(url: string | undefined = process.env.DATABASE_URL) {
  if (!url) throw new Error("DATABASE_URL is not set");
  const connectionString = url.replace(/[?&]schema=[^&]+/, "");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}
