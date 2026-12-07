import { createPrisma } from "../src/lib/prisma-client";

async function main() {
  const prisma = createPrisma();
  try {
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "public"."examinations"
      ADD COLUMN IF NOT EXISTS "verification_passes" integer NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS "last_verified_note" text
    `);

    const sourced = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
      `SELECT
         id::text AS id,
         code,
         name,
         conducting_authority,
         status::text AS status,
         lifecycle::text AS lifecycle,
         official_website,
         source_url,
         official_exam_date,
         academic_year,
         mode,
         notes
       FROM "public"."examinations"
       WHERE code IN ('AEEE', 'PESSAT', 'SNUCEE')
       ORDER BY code ASC`
    );

    console.log("=== AUDIT OF CURRENTLY SOURCED EXAMS ===");
    for (const row of sourced) {
      const hasOfficialSite = Boolean(String(row.official_website ?? "").trim());
      const hasSourceUrl = Boolean(String(row.source_url ?? "").trim());
      const hasExamDate = row.official_exam_date !== null;
      const issues: string[] = [];
      if (!hasOfficialSite) issues.push("missing official_website");
      if (!hasSourceUrl) issues.push("missing source_url");
      if (!hasExamDate) issues.push("missing official_exam_date");
      console.log(JSON.stringify({
        code: row.code,
        name: row.name,
        authority: row.conducting_authority,
        status: row.status,
        lifecycle: row.lifecycle,
        official_website: row.official_website,
        source_url: row.source_url,
        official_exam_date: row.official_exam_date,
        audit_flags: issues.length > 0 ? issues : ["ready_for_pass_2_review"]
      }, null, 2));
    }

    // Downgrade sourced exams with incomplete official fields to PENDING until Pass 2 completes
    const downgraded = await prisma.$queryRawUnsafe<{ code: string | null }[]>(
      `UPDATE "public"."examinations"
       SET
         "status" = 'PENDING'::"VerificationStatus",
         "verification_passes" = 1,
         "last_verified_note" = 'Pass 1: source_url present; awaiting official_website / date / brochure cross-check (Pass 2)',
         "updated_at" = NOW()
       WHERE code IN ('AEEE', 'PESSAT', 'SNUCEE')
         AND (
           NULLIF(TRIM(COALESCE("official_website", '')), '') IS NULL
           OR "official_exam_date" IS NULL
         )
       RETURNING code`
    );
    console.log("Set to PENDING (Pass 1 complete, awaiting Pass 2):", downgraded.map((d) => d.code));
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => { console.error(err); process.exit(1); });