import { createPrisma } from "../src/lib/prisma-client";

async function main() {
  const prisma = createPrisma();
  try {
    const cols = await prisma.$queryRawUnsafe(
      `SELECT column_name::text AS column_name, data_type::text AS data_type
       FROM information_schema.columns
       WHERE table_schema = 'public' AND table_name = 'student_progress'
       ORDER BY ordinal_position`
    );
    const sample = await prisma.$queryRawUnsafe(
      `SELECT * FROM "public"."student_progress" LIMIT 3`
    );
    console.log({ cols, sample });
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
