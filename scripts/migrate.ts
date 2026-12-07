/**
 * Network-independent equivalent of `prisma migrate deploy`.
 * Applies each prisma/migrations/<name>/migration.sql that is not yet recorded, and records them in
 * the standard `_prisma_migrations` table (same checksum algorithm), so the official Prisma
 * CLI will treat the database as up to date when you later use it.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { withClient } from "./db";

const dir = path.resolve("prisma/migrations");

withClient(async (c) => {
  await c.query(`CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
    id VARCHAR(36) PRIMARY KEY NOT NULL, checksum VARCHAR(64) NOT NULL, finished_at TIMESTAMPTZ,
    migration_name VARCHAR(255) NOT NULL, logs TEXT, rolled_back_at TIMESTAMPTZ,
    started_at TIMESTAMPTZ NOT NULL DEFAULT now(), applied_steps_count INTEGER NOT NULL DEFAULT 0)`);
  const done = new Set((await c.query(`SELECT migration_name FROM "_prisma_migrations" WHERE finished_at IS NOT NULL`)).rows.map((r) => r.migration_name));
  const names = fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  let applied = 0;
  for (const n of names) {
    if (done.has(n)) continue;
    const sql = fs.readFileSync(path.join(dir, n, "migration.sql"), "utf8");
    const checksum = crypto.createHash("sha256").update(sql).digest("hex");
    await c.query("BEGIN");
    try {
      await c.query(sql);
      await c.query(
        `INSERT INTO "_prisma_migrations"(id, checksum, migration_name, finished_at, applied_steps_count) VALUES ($1,$2,$3,now(),1)`,
        [crypto.randomUUID(), checksum, n]);
      await c.query("COMMIT");
      console.log(`applied migration ${n}`);
      applied++;
    } catch (e) { await c.query("ROLLBACK"); throw e; }
  }
  console.log(applied ? `${applied} migration(s) applied` : "database is up to date");
}).catch((e) => { console.error(e.message); process.exit(1); });
