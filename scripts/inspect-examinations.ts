import { createPrisma } from "../src/lib/prisma-client";

async function main() {
  const prisma = createPrisma();
  try {
    const cols = await prisma.$queryRawUnsafe<{ column_name: string; data_type: string; udt_name: string }[]>(
      `SELECT column_name::text AS column_name, data_type::text AS data_type, udt_name::text AS udt_name
       FROM information_schema.columns
       WHERE table_schema = 'public' AND table_name = 'examinations'
       ORDER BY ordinal_position`
    );
    console.log("Columns:", JSON.stringify(cols, null, 2));
    const sample = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(`SELECT * FROM "public"."examinations" LIMIT 3`);
    console.log("Sample rows:", JSON.stringify(sample, null, 2));
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => { console.error(err); process.exit(1); });