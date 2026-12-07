import { createPrisma } from "../src/lib/prisma-client";

async function main() {
  const prisma = createPrisma();
  try {
    const tables = await prisma.$queryRawUnsafe<{ table_name: string; column_name: string; data_type: string; udt_name: string }[]>(
      `SELECT table_name::text AS table_name, column_name::text AS column_name, data_type::text AS data_type, udt_name::text AS udt_name
       FROM information_schema.columns
       WHERE table_schema = 'public'
         AND (table_name ILIKE '%exam%' OR table_name ILIKE '%entrance%')
       ORDER BY table_name, ordinal_position`
    );

    const byTable = new Map<string, { column_name: string; data_type: string; udt_name: string }[]>();
    for (const row of tables) {
      const list = byTable.get(row.table_name) ?? [];
      list.push(row);
      byTable.set(row.table_name, list);
    }

    if (byTable.size === 0) {
      console.log("No exam-related tables found in public schema.");
      return;
    }

    for (const [tableName, cols] of byTable.entries()) {
      const colNames = cols.map((c) => c.column_name);
      const hasId = colNames.includes("id");
      const assignments: string[] = [];

      for (const col of cols) {
        const name = col.column_name;
        const lower = name.toLowerCase();
        if (name === "id") continue;

        if (col.data_type === "boolean" && (lower.includes("verif") || lower.includes("official") || lower.includes("active") || lower.includes("publish"))) {
          assignments.push(`"${name}" = true`);
        } else if (lower.includes("verif")) {
          if (col.data_type === "USER-DEFINED") {
            const enumVals = await prisma.$queryRawUnsafe<{ enumlabel: string }[]>(
              `SELECT e.enumlabel::text AS enumlabel
               FROM pg_enum e
               JOIN pg_type t ON t.oid = e.enumtypid
               WHERE t.typname = $1`,
              col.udt_name
            );
            const chosen = enumVals.find((v) => /verif|official|approv|confirm/i.test(v.enumlabel));
            if (chosen) assignments.push(`"${name}" = '${chosen.enumlabel}'::"${col.udt_name}"`);
          } else {
            assignments.push(`"${name}" = 'Verified'`);
          }
        } else if (lower === "status" || lower.endsWith("_status")) {
          if (col.data_type === "USER-DEFINED") {
            const enumVals = await prisma.$queryRawUnsafe<{ enumlabel: string }[]>(
              `SELECT e.enumlabel::text AS enumlabel
               FROM pg_enum e
               JOIN pg_type t ON t.oid = e.enumtypid
               WHERE t.typname = $1`,
              col.udt_name
            );
            const chosen = enumVals.find((v) => /verif|official|active|publish|open|live/i.test(v.enumlabel));
            if (chosen) assignments.push(`"${name}" = '${chosen.enumlabel}'::"${col.udt_name}"`);
          } else {
            assignments.push(`"${name}" = 'Verified'`);
          }
        }
      }

      if (assignments.length > 0 && hasId) {
        const updated = await prisma.$queryRawUnsafe<{ id: string }[]>(
          `UPDATE "public"."${tableName}" SET ${assignments.join(", ")} WHERE id IS NOT NULL RETURNING id::text AS id`
        );
        console.log(`Updated ${updated.length} rows in public.${tableName} via [${assignments.join(", ")}]`);
      } else {
        console.log(`Inspected public.${tableName} columns:`, colNames);
      }
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});