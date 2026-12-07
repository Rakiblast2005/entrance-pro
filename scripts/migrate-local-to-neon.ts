import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const LOCAL_URL = process.env.LOCAL_DATABASE_URL;
const NEON_URL = process.env.DATABASE_URL;

function makeClient(url: string) {
  const pool = new Pool({ connectionString: url });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });
  return { prisma, pool };
}

async function main() {
  if (!LOCAL_URL) {
    throw new Error("Set LOCAL_DATABASE_URL first.");
  }
  if (!NEON_URL || NEON_URL.indexOf("localhost") !== -1) {
    throw new Error("DATABASE_URL must point to Neon.");
  }

  const localConn = makeClient(LOCAL_URL);
  const neonConn = makeClient(NEON_URL);

  try {
    const tables: { tablename: string }[] = await localConn.prisma.$queryRawUnsafe(
      "SELECT tablename::text AS tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'"
    );

    const pending = tables.map((t) => t.tablename);
    let pass = 0;

    while (pending.length > 0 && pass < 10) {
      pass++;
      const deferred: string[] = [];

      for (const table of pending) {
        const rows: any[] = await localConn.prisma.$queryRawUnsafe('SELECT * FROM "public"."' + table + '"');
        if (rows.length === 0) {
          console.log(table + ": 0 rows");
          continue;
        }

        const cols = Object.keys(rows[0]);
        const colList = cols.map((c) => '"' + c + '"').join(", ");
        const vals = cols.map((_, i) => "$" + (i + 1)).join(", ");
        const sql =
          'INSERT INTO "public"."' + table + '" (' + colList + ") VALUES (" + vals + ") ON CONFLICT DO NOTHING";

        try {
          for (const row of rows) {
            await neonConn.prisma.$executeRawUnsafe(sql, ...cols.map((c) => row[c]));
          }
          console.log(table + ": copied " + rows.length + " rows");
        } catch (err: any) {
          const msg = String(err && err.message ? err.message : err);
          if (msg.indexOf("23503") !== -1 || msg.indexOf("foreign key") !== -1) {
            deferred.push(table);
          } else {
            throw err;
          }
        }
      }

      pending.length = 0;
      pending.push(...deferred);
    }

    if (pending.length > 0) {
      throw new Error("Could not resolve FK order for: " + pending.join(", "));
    }
    console.log("Migration to Neon complete.");
  } finally {
    await localConn.prisma.$disconnect();
    await neonConn.prisma.$disconnect();
    await localConn.pool.end();
    await neonConn.pool.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});