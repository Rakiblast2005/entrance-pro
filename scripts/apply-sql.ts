/** Apply one or more raw .sql files in order:  tsx scripts/apply-sql.ts a.sql b.sql */
import fs from "node:fs";
import { withClient } from "./db";

const files = process.argv.slice(2);
if (files.length === 0) { console.error("usage: apply-sql.ts <file.sql> [...]"); process.exit(1); }

withClient(async (c) => {
  for (const f of files) {
    await c.query(fs.readFileSync(f, "utf8"));
    console.log(`applied ${f}`);
  }
}).catch((e) => { console.error(e.message); process.exit(1); });
