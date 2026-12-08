import { db } from "../src/lib/db";
import crypto from "crypto";

const Q_BANK = [
  { subj: "Physics", stmt: "Uniform acceleration a from rest: distance in nth second?", opts: ["a(2n-1)/2", "an2/2", "a(n-1)/2", "2an"], ans: "A", diff: "EASY" as const },
  { subj: "Physics", stmt: "Two 6 uF capacitors in series across 18 V: drop across 6 uF?", opts: ["6 V", "9 V", "12 V", "18 V"], ans: "C", diff: "MEDIUM" as const },
  { subj: "Chemistry", stmt: "Highest first ionization enthalpy among B, C, N, O?", opts: ["Boron", "Carbon", "Nitrogen", "Oxygen"], ans: "C", diff: "MEDIUM" as const },
  { subj: "Chemistry", stmt: "First-order reaction with k = 0.693 min-1: half-life?", opts: ["0.5 min", "1.0 min", "2.0 min", "0.693 min"], ans: "B", diff: "EASY" as const },
  { subj: "Mathematics", stmt: "If det(A) = 3 for 3x3 matrix A, what is det(2A)?", opts: ["6", "12", "24", "81"], ans: "C", diff: "EASY" as const },
  { subj: "Mathematics", stmt: "Integral from 0 to pi/2 of sin2(x) dx equals:", opts: ["pi/4", "pi/2", "1", "0"], ans: "A", diff: "EASY" as const },
];

const MOCKS = [
  { cat: "TOPIC" as const, suffix: "Topic-Wise Drill", mins: 25, count: 2 },
  { cat: "DAILY" as const, suffix: "Daily Practice Sprint", mins: 20, count: 3 },
  { cat: "FULL_LENGTH" as const, suffix: "Full-Length Mock Test", mins: 90, count: 6 },
];

async function main() {
  const exams = await db.examination.findMany({
    where: { isActive: true, category: { not: "ADMISSION_PROCESS" } },
    include: { mockTests: { include: { questions: true } }, questions: true },
  });
  const subjects = await db.subject.findMany();
  if (!subjects.length) return console.log("No subjects found");

  let createdMocks = 0;
  let addedQ = 0;
  let linkedQ = 0;

  for (const ex of exams) {
    const pool = [...ex.questions];
    for (const item of Q_BANK) {
      const subj = subjects.find((s) => s.name.toLowerCase().includes(item.subj.toLowerCase())) ?? subjects[0];
      const hash = crypto.createHash("sha256").update(`${ex.code}:${subj.id}:${item.stmt}`).digest("hex");
      const q = await db.question.upsert({
        where: { contentHash: hash },
        update: {},
        create: {
          examinationId: ex.id,
          subjectId: subj.id,
          statement: `[${ex.code}] ${item.stmt}`,
          type: "MCQ",
          difficulty: item.diff,
          correctAnswer: item.ans,
          source: "MANUAL",
          marks: 4,
          negativeMarks: 1,
          reviewStatus: "APPROVED",
          contentHash: hash,
          isSample: true,
          options: { create: item.opts.map((text, i) => ({ label: ["A", "B", "C", "D"][i], text, position: i + 1 })) },
        },
      });
      if (!pool.some((p) => p.id === q.id)) { pool.push(q); addedQ++; }
    }

    for (const m of MOCKS) {
      const title = `${ex.code} - ${m.suffix}`;
      let mt = ex.mockTests.find((x) => x.category === m.cat && x.title === title) ?? ex.mockTests.find((x) => x.category === m.cat);
      if (!mt) {
        mt = await db.mockTest.create({
          data: { examinationId: ex.id, title, category: m.cat, durationMinutes: m.mins, totalMarks: 0, isSample: true },
          include: { questions: true },
        });
        createdMocks++;
      }
      const existingIds = new Set(mt.questions.map((x) => x.questionId));
      let pos = mt.questions.reduce((max, x) => Math.max(max, x.position), 0) + 1;
      for (const q of pool.slice(0, m.count)) {
        if (!existingIds.has(q.id)) {
          await db.mockTestQuestion.create({ data: { mockTestId: mt.id, questionId: q.id, position: pos++, sectionName: `${ex.code} ${m.cat}` } });
          existingIds.add(q.id);
          linkedQ++;
        }
      }
      await db.mockTest.update({ where: { id: mt.id }, data: { totalMarks: existingIds.size * 4 } });
    }
  }
  console.log({ examsProcessed: exams.length, createdMocks, addedQ, linkedQ });
}

main().finally(() => process.exit(0));
