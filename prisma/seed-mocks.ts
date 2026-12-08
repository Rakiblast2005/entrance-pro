import "dotenv/config";
import { db } from "../src/lib/db";
import crypto from "crypto";

const Q_BANK = [
  { subj: "Physics", stmt: "Uniform acceleration a from rest: distance covered in the nth second is:", opts: ["a(2n-1)/2", "an^2/2", "a(n-1)/2", "2an"], ans: "A", diff: "EASY" as const },
  { subj: "Physics", stmt: "Two 6 uF capacitors in series across 18 V: voltage drop across one 6 uF capacitor is:", opts: ["6 V", "9 V", "12 V", "18 V"], ans: "B", diff: "MEDIUM" as const },
  { subj: "Physics", stmt: "In photoelectric effect, doubling incident light intensity at constant frequency above threshold makes stopping potential:", opts: ["Double", "Halve", "Remain unchanged", "Increase by sqrt(2)"], ans: "C", diff: "EASY" as const },
  { subj: "Physics", stmt: "Dimensional formula of Planck's constant h is identical to that of:", opts: ["Linear momentum", "Angular momentum", "Torque", "Power"], ans: "B", diff: "EASY" as const },
  { subj: "Physics", stmt: "A wire of resistance R is stretched to double its original length at constant volume. Its new resistance is:", opts: ["2R", "4R", "R/2", "R/4"], ans: "B", diff: "EASY" as const },
  { subj: "Physics", stmt: "Escape velocity from Earth's surface (radius R, surface gravity g) equals:", opts: ["sqrt(gR)", "sqrt(2gR)", "2gR", "sqrt(gR/2)"], ans: "B", diff: "EASY" as const },
  { subj: "Physics", stmt: "In an adiabatic expansion of an ideal gas, internal energy of the gas:", opts: ["Increases", "Decreases", "Remains constant", "Becomes zero"], ans: "B", diff: "MEDIUM" as const },
  { subj: "Physics", stmt: "Magnetic field at the center of a circular loop of radius r carrying current I is:", opts: ["mu0*I/(2r)", "mu0*I/(2*pi*r)", "mu0*I*r/2", "mu0*I/(4*pi*r^2)"], ans: "A", diff: "EASY" as const },
  { subj: "Physics", stmt: "For constructive interference in Young's double-slit experiment, path difference must be:", opts: ["n*lambda", "(2n+1)*lambda/2", "n*lambda/4", "(n+1/4)*lambda"], ans: "A", diff: "EASY" as const },
  { subj: "Chemistry", stmt: "Which element has the highest first ionization enthalpy among B, C, N, and O?", opts: ["Boron", "Carbon", "Nitrogen", "Oxygen"], ans: "C", diff: "MEDIUM" as const },
  { subj: "Chemistry", stmt: "For a first-order reaction with rate constant k = 0.693 min^-1, the half-life is:", opts: ["0.5 min", "1.0 min", "2.0 min", "0.693 min"], ans: "B", diff: "EASY" as const },
  { subj: "Chemistry", stmt: "Hybridization of the central atom in SF6 is:", opts: ["sp3", "sp3d", "sp3d2", "dsp2"], ans: "C", diff: "EASY" as const },
  { subj: "Chemistry", stmt: "Which of the following is a Lewis acid?", opts: ["NH3", "H2O", "BF3", "OH-"], ans: "C", diff: "EASY" as const },
  { subj: "Chemistry", stmt: "Number of sigma and pi bonds in ethyne (C2H2) respectively are:", opts: ["3 sigma, 2 pi", "2 sigma, 3 pi", "4 sigma, 1 pi", "3 sigma, 1 pi"], ans: "A", diff: "EASY" as const },
  { subj: "Chemistry", stmt: "pH of a 10^-3 M aqueous HCl solution at 298 K is:", opts: ["3", "11", "4", "2"], ans: "A", diff: "EASY" as const },
  { subj: "Chemistry", stmt: "Oxidation state of chromium in K2Cr2O7 is:", opts: ["+3", "+6", "+7", "+4"], ans: "B", diff: "EASY" as const },
  { subj: "Chemistry", stmt: "Which gas deviates most from ideal behavior at room temperature and high pressure?", opts: ["He", "H2", "N2", "NH3"], ans: "D", diff: "MEDIUM" as const },
  { subj: "Mathematics", stmt: "If det(A) = 3 for a 3x3 matrix A, what is det(2A)?", opts: ["6", "12", "24", "81"], ans: "C", diff: "EASY" as const },
  { subj: "Mathematics", stmt: "The definite integral from 0 to pi/2 of sin^2(x) dx equals:", opts: ["pi/4", "pi/2", "1", "0"], ans: "A", diff: "EASY" as const },
  { subj: "Mathematics", stmt: "Derivative of ln(sin x) with respect to x is:", opts: ["tan x", "cot x", "sec x", "-cot x"], ans: "B", diff: "EASY" as const },
  { subj: "Mathematics", stmt: "Sum of an infinite geometric series with first term a = 6 and common ratio r = 1/3 is:", opts: ["9", "12", "18", "8"], ans: "A", diff: "EASY" as const },
  { subj: "Mathematics", stmt: "Number of ways to arrange the letters of the word 'APPLE' is:", opts: ["120", "60", "24", "30"], ans: "B", diff: "EASY" as const },
  { subj: "Mathematics", stmt: "Eccentricity of a rectangular hyperbola is:", opts: ["1", "sqrt(2)", "1/sqrt(2)", "2"], ans: "B", diff: "MEDIUM" as const },
  { subj: "Mathematics", stmt: "If A and B are independent events with P(A) = 0.4 and P(B) = 0.5, P(A and B) is:", opts: ["0.9", "0.2", "0.1", "0.45"], ans: "B", diff: "EASY" as const },
  { subj: "Mathematics", stmt: "Value of lim (x -> 0) (sin 5x) / x is:", opts: ["1", "5", "1/5", "0"], ans: "B", diff: "EASY" as const },
];

const MOCKS = [
  { cat: "TOPIC" as const, suffix: "Topic-Wise Drill", mins: 35, count: 25 },
  { cat: "DAILY" as const, suffix: "Daily Practice Sprint", mins: 20, count: 10 },
  { cat: "FULL_LENGTH" as const, suffix: "Full-Length Mock Test", mins: 90, count: 25 },
];

async function main() {
  console.log("Connecting to Neon...");
  const [exams, subjects] = await Promise.all([
    db.examination.findMany({
      where: { isActive: true, category: { not: "ADMISSION_PROCESS" } },
      include: { mockTests: { include: { questions: true } }, questions: true },
    }),
    db.subject.findMany(),
  ]);
  if (!subjects.length) return console.log("No subjects found");

  const questionRows = [];
  const optionMeta: { hash: string; opts: string[] }[] = [];

  for (const ex of exams) {
    for (const item of Q_BANK) {
      const subj = subjects.find((s) => s.name.toLowerCase().includes(item.subj.toLowerCase())) ?? subjects[0];
      const hash = crypto.createHash("sha256").update(`${ex.code}:${subj.id}:${item.stmt}`).digest("hex");
      questionRows.push({
        examinationId: ex.id,
        subjectId: subj.id,
        statement: `[${ex.code}] ${item.stmt}`,
        type: "MCQ" as const,
        difficulty: item.diff,
        correctAnswer: item.ans,
        source: "MANUAL" as const,
        marks: 4,
        negativeMarks: 1,
        reviewStatus: "APPROVED" as const,
        contentHash: hash,
        isSample: true,
      });
      optionMeta.push({ hash, opts: item.opts });
    }
  }

  const createdQ = await db.question.createMany({ data: questionRows, skipDuplicates: true });
  const allQuestions = await db.question.findMany({
    where: { contentHash: { in: optionMeta.map((o) => o.hash) } },
    select: { id: true, examinationId: true, contentHash: true, _count: { select: { options: true } } },
  });

  const qByHash = new Map(allQuestions.map((q) => [q.contentHash, q]));
  const optionRows: { questionId: string; label: string; text: string; position: number }[] = [];
  for (const meta of optionMeta) {
    const q = qByHash.get(meta.hash);
    if (q && q._count.options === 0) {
      meta.opts.forEach((text, i) => {
        optionRows.push({ questionId: q.id, label: ["A", "B", "C", "D"][i], text, position: i + 1 });
      });
    }
  }
  if (optionRows.length) await db.questionOption.createMany({ data: optionRows, skipDuplicates: true });

  const questionsByExam = new Map<string, string[]>();
  for (const q of allQuestions) {
    const list = questionsByExam.get(q.examinationId) ?? [];
    list.push(q.id);
    questionsByExam.set(q.examinationId, list);
  }

  let createdMocks = 0;
  const linkRows = [];
  for (const ex of exams) {
    const pool = [...new Set([...ex.questions.map((q) => q.id), ...(questionsByExam.get(ex.id) ?? [])])];
    for (const m of MOCKS) {
      const title = `${ex.code} - ${m.suffix}`;
      let mt = ex.mockTests.find((x) => x.category === m.cat && x.title === title) ?? ex.mockTests.find((x) => x.category === m.cat);
      if (!mt) {
        mt = await db.mockTest.create({
          data: { examinationId: ex.id, title, category: m.cat, durationMinutes: m.mins, totalMarks: m.count * 4, isSample: true },
          include: { questions: true },
        });
        createdMocks++;
      }
      const existingIds = new Set(mt.questions.map((x) => x.questionId));
      let pos = mt.questions.reduce((max, x) => Math.max(max, x.position), 0) + 1;
      for (const qId of pool.slice(0, m.count)) {
        if (!existingIds.has(qId)) {
          linkRows.push({ mockTestId: mt.id, questionId: qId, position: pos++, sectionName: `${ex.code} ${m.cat}` });
          existingIds.add(qId);
        }
      }
      await db.mockTest.update({ where: { id: mt.id }, data: { durationMinutes: m.mins, totalMarks: existingIds.size * 4 } });
    }
  }
  const linked = linkRows.length ? await db.mockTestQuestion.createMany({ data: linkRows, skipDuplicates: true }) : { count: 0 };
  console.log({ examsProcessed: exams.length, createdMocks, addedQ: createdQ.count, linkedQ: linked.count });
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => process.exit(0));