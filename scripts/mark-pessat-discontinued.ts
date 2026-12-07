import { createPrisma } from "../src/lib/prisma-client";

async function main() {
  const prisma = createPrisma();
  try {
    const sql = [
      "UPDATE \"public\".\"examinations\"",
      "SET",
      "  \"lifecycle\" = 'DISCONTINUED'::\"ExamLifecycle\",",
      "  \"last_verified_note\" = 'Discontinued separate PESSAT B.Tech test; PES University admissions use JEE Main / KCET',",
      "  \"updated_at\" = NOW()",
      "WHERE UPPER(code) = 'PESSAT'"
    ].join(" ");
    await prisma.$executeRawUnsafe(sql);
    console.log("Updated PESSAT lifecycle to DISCONTINUED.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => { console.error(err); process.exit(1); });