import { createPrisma } from "../src/lib/prisma-client";

function isValidHttpsUrl(val: string | undefined): boolean {
  if (!val) return false;
  try {
    const u = new URL(val);
    return u.protocol === "https:" && u.hostname.includes(".");
  } catch {
    return false;
  }
}

async function main() {
  const [code, passArg, officialWebsite, sourceUrl, authority, note] = process.argv.slice(2);
  const passNum = Number(passArg);
  if (!code || (passNum !== 1 && passNum !== 2)) {
    console.error("Usage: npx tsx scripts/verify-exam-pass.ts <EXAM_CODE> <1|2> <OFFICIAL_WEBSITE> <SOURCE_URL> [AUTHORITY] [NOTE]");
    process.exit(1);
  }
  if (!isValidHttpsUrl(officialWebsite) || !isValidHttpsUrl(sourceUrl)) {
    console.error("Both OFFICIAL_WEBSITE and SOURCE_URL must be valid https:// URLs from an authorized source.");
    process.exit(1);
  }

  const prisma = createPrisma();
  try {
    const existing = await prisma.$queryRawUnsafe<{ id: string; code: string; verification_passes: number }[]>(
      `SELECT id::text AS id, code, COALESCE(verification_passes, 0)::int AS verification_passes FROM "public"."examinations" WHERE UPPER(code) = UPPER($1) LIMIT 1`,
      code
    );
    const exam = existing[0];
    if (!exam) {
      console.error("Exam code not found: " + code);
      process.exit(1);
    }

    if (passNum === 2 && exam.verification_passes < 1) {
      console.error("Cannot run Pass 2 before Pass 1 is recorded for " + exam.code);
      process.exit(1);
    }

    if (passNum === 1) {
      await prisma.$executeRawUnsafe(
        `UPDATE "public"."examinations"
         SET
           "official_website" = $1,
           "source_url" = $2,
           "conducting_authority" = COALESCE(NULLIF($3, ''), "conducting_authority"),
           "status" = 'PENDING'::"VerificationStatus",
           "verification_passes" = 1,
           "last_verified_note" = $4,
           "updated_at" = NOW()
         WHERE id = $5::uuid`,
        officialWebsite,
        sourceUrl,
        authority ?? "",
        note ?? "Pass 1: Official domain and source URL recorded",
        exam.id
      );
      console.log("Pass 1 recorded (status=PENDING) for " + exam.code);
    } else {
      await prisma.$executeRawUnsafe(
        `UPDATE "public"."examinations"
         SET
           "official_website" = $1,
           "source_url" = $2,
           "conducting_authority" = COALESCE(NULLIF($3, ''), "conducting_authority"),
           "status" = 'VERIFIED'::"VerificationStatus",
           "lifecycle" = 'ACTIVE'::"ExamLifecycle",
           "verification_passes" = 2,
           "verified_at" = NOW(),
           "last_verified_note" = $4,
           "updated_at" = NOW()
         WHERE id = $5::uuid`,
        officialWebsite,
        sourceUrl,
        authority ?? "",
        note ?? "Pass 2: Cross-checked against official notification/brochure",
        exam.id
      );
      console.log("Pass 2 complete (status=VERIFIED, lifecycle=ACTIVE) for " + exam.code);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => { console.error(err); process.exit(1); });