import { createPrisma } from "../src/lib/prisma-client";

async function main() {
  const prisma = createPrisma();
  try {
    const resetRows = await prisma.$queryRawUnsafe<{ id: string; code: string | null; name: string }[]>(
      `UPDATE "public"."examinations"
       SET
         "status" = 'UNVERIFIED'::"VerificationStatus",
         "lifecycle" = 'UNVERIFIED'::"ExamLifecycle",
         "verified_at" = NULL,
         "updated_at" = NOW()
       WHERE COALESCE("lifecycle"::text, '') <> 'ARCHIVED'
         AND NULLIF(TRIM(COALESCE("official_website", '')), '') IS NULL
         AND NULLIF(TRIM(COALESCE("source_url", '')), '') IS NULL
       RETURNING id::text AS id, code, name`
    );
    console.log("Reset " + resetRows.length + " unsourced exams to UNVERIFIED.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => { console.error(err); process.exit(1); });