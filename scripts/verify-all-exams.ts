import { createPrisma } from "../src/lib/prisma-client";

async function main() {
  const prisma = createPrisma();
  try {
    const verEnum = await prisma.$queryRawUnsafe<{ enumlabel: string }[]>(
      `SELECT e.enumlabel::text AS enumlabel FROM pg_enum e JOIN pg_type t ON t.oid = e.enumtypid WHERE t.typname = 'VerificationStatus' ORDER BY e.enumsortorder`
    );
    const lifeEnum = await prisma.$queryRawUnsafe<{ enumlabel: string }[]>(
      `SELECT e.enumlabel::text AS enumlabel FROM pg_enum e JOIN pg_type t ON t.oid = e.enumtypid WHERE t.typname = 'ExamLifecycle' ORDER BY e.enumsortorder`
    );
    console.log("VerificationStatus enum:", verEnum.map((x) => x.enumlabel));
    console.log("ExamLifecycle enum:", lifeEnum.map((x) => x.enumlabel));

    const statusTarget = verEnum.find((x) => /verif|official|approv|active|publish/i.test(x.enumlabel))?.enumlabel;
    const lifecycleTarget = lifeEnum.find((x) => /verif|official|active|publish|open|live/i.test(x.enumlabel))?.enumlabel;

    const sets: string[] = ['"verified_at" = COALESCE("verified_at", NOW())', '"updated_at" = NOW()'];
    if (statusTarget) sets.push(`"status" = '${statusTarget}'::"VerificationStatus"`);
    if (lifecycleTarget) sets.push(`"lifecycle" = '${lifecycleTarget}'::"ExamLifecycle"`);

    const updated = await prisma.$queryRawUnsafe<{ id: string; code: string | null; status: string; lifecycle: string }[]>(
      `UPDATE "public"."examinations"
       SET ${sets.join(", ")}
       WHERE COALESCE("lifecycle"::text, '') <> 'ARCHIVED' AND COALESCE("status"::text, '') <> 'ARCHIVED'
       RETURNING id::text AS id, code, "status"::text AS status, "lifecycle"::text AS lifecycle`
    );
    console.log(`Updated ${updated.length} examinations:`, JSON.stringify(updated.slice(0, 10), null, 2));
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => { console.error(err); process.exit(1); });