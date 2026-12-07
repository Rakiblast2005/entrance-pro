import { createPrisma } from "../src/lib/prisma-client";

async function main() {
  const prisma = createPrisma();
  try {
    const rows = await prisma.$queryRawUnsafe<{
      id: string;
      code: string | null;
      name: string;
      status: string;
      lifecycle: string;
      official_website: string | null;
      source_url: string | null;
      notes: string | null;
    }[]>(`
      SELECT
        id::text AS id,
        code,
        name,
        status::text AS status,
        lifecycle::text AS lifecycle,
        official_website,
        source_url,
        notes
      FROM "public"."examinations"
      WHERE COALESCE(lifecycle::text, '') <> 'ARCHIVED'
      ORDER BY code ASC NULLS LAST, name ASC
    `);

    const withSource = rows.filter((r) => Boolean(r.official_website?.trim() || r.source_url?.trim()));
    const withoutSource = rows.filter((r) => !r.official_website?.trim() && !r.source_url?.trim());

    console.log(`Total active/non-archived exams: ${rows.length}`);
    console.log(`With official_website or source_url: ${withSource.length}`);
    console.log(`Without official_website or source_url: ${withoutSource.length}`);
    console.log("--- WITHOUT OFFICIAL SOURCE URL ---");
    for (const r of withoutSource) {
      console.log(`${r.code ?? "NO-CODE"} | ${r.name} | status=${r.status} | notes=${(r.notes ?? "").slice(0, 80)}`);
    }
    console.log("--- WITH OFFICIAL SOURCE URL ---");
    for (const r of withSource) {
      console.log(`${r.code ?? "NO-CODE"} | ${r.name} | site=${r.official_website ?? "-"} | src=${r.source_url ?? "-"}`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => { console.error(err); process.exit(1); });