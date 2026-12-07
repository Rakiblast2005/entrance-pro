import { createPrisma } from "../src/lib/prisma-client";

async function main() {
  const prisma = createPrisma();
  try {
    const roles = await prisma.$queryRawUnsafe(
      `SELECT DISTINCT role::text AS role FROM "public"."users"`
    );
    const profiles = await prisma.$queryRawUnsafe(
      `SELECT user_id::text, school, city, preparation_level::text AS prep, study_hours_per_day::float AS hrs FROM "public"."student_profiles" LIMIT 5`
    );
    console.log({ roles, profiles });
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
