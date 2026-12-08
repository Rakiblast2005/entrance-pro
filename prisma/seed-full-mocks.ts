import "dotenv/config";
import { db } from "../src/lib/db";

type ExamMockConfig = {
  codesOrSlugs: string[];
  title: string;
  durationMinutes: number;
  maxQuestions: number;
  marksPerQuestion: number;
  isSample: boolean;
};

const EXAM_MOCK_CONFIGS: ExamMockConfig[] = [
  {
    codesOrSlugs: ["VITEEE", "viteee"],
    title: "VITEEE 2026 - Full-Length Mock Test 01",
    durationMinutes: 150,
    maxQuestions: 125,
    marksPerQuestion: 1,
    isSample: true,
  },
  {
    codesOrSlugs: ["MET", "met"],
    title: "MET 2026 - Full-Length Mock Test 01",
    durationMinutes: 120,
    maxQuestions: 60,
    marksPerQuestion: 4,
    isSample: false,
  },
  {
    codesOrSlugs: ["BITSAT", "bitsat"],
    title: "BITSAT 2026 - Full-Length Mock Test 01",
    durationMinutes: 180,
    maxQuestions: 130,
    marksPerQuestion: 3,
    isSample: false,
  },
  {
    codesOrSlugs: ["SRMJEEE", "srmjeee"],
    title: "SRMJEEE 2026 - Full-Length Mock Test 01",
    durationMinutes: 150,
    maxQuestions: 125,
    marksPerQuestion: 1,
    isSample: false,
  },
  {
    codesOrSlugs: ["AEEE", "aeee"],
    title: "AEEE 2026 - Full-Length Mock Test 01",
    durationMinutes: 150,
    maxQuestions: 100,
    marksPerQuestion: 3,
    isSample: false,
  },
  {
    codesOrSlugs: ["COMEDK", "COMEDK UGET", "comedk"],
    title: "COMEDK UGET 2026 - Full-Length Mock Test 01",
    durationMinutes: 180,
    maxQuestions: 180,
    marksPerQuestion: 1,
    isSample: false,
  },
  {
    codesOrSlugs: ["AP EAPCET", "APEAPCET", "eapcet"],
    title: "AP EAPCET 2026 - Full-Length Mock Test 01",
    durationMinutes: 180,
    maxQuestions: 160,
    marksPerQuestion: 1,
    isSample: false,
  },
];

async function withRetry<T>(fn: () => Promise<T>, retries = 4): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      await db.$disconnect().catch(() => {});
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }
  throw lastErr;
}

async function main() {
  for (const cfg of EXAM_MOCK_CONFIGS) {
    const exam = await withRetry(() =>
      db.examination.findFirst({
        where: {
          OR: cfg.codesOrSlugs.flatMap((token) => [
            { code: { equals: token, mode: "insensitive" } },
            { slug: { contains: token, mode: "insensitive" } },
          ]),
        },
      })
    );

    if (!exam) {
      console.warn(`Examination not found for: ${cfg.title}`);
      continue;
    }

    const pattern = await withRetry(() =>
      db.examPattern.findFirst({
        where: { examinationId: exam.id },
        orderBy: { version: "desc" },
      })
    );

    const questions = await withRetry(() =>
      db.question.findMany({
        where: { examinationId: exam.id },
        include: { subject: true },
        orderBy: [{ subject: { name: "asc" } }, { createdAt: "asc" }],
      })
    );

    if (questions.length === 0) {
      console.warn(`No questions found for ${exam.code}; skipping mock creation.`);
      continue;
    }

    // Round-robin pick across subjects up to available count and cfg.maxQuestions
    const bySubject = new Map<string, typeof questions>();
    for (const q of questions) {
      const key = q.subject?.name ?? "General";
      const list = bySubject.get(key) ?? [];
      list.push(q);
      bySubject.set(key, list);
    }

    const subjectNames = Array.from(bySubject.keys());
    const targetCount = Math.min(cfg.maxQuestions, questions.length);
    const selected: Array<{ questionId: string; sectionName: string }> = [];
    const usedIds = new Set<string>();

    let subjIdx = 0;
    while (selected.length < targetCount) {
      let progressed = false;
      for (let i = 0; i < subjectNames.length && selected.length < targetCount; i++) {
        const sName = subjectNames[(subjIdx + i) % subjectNames.length];
        const bucket = bySubject.get(sName) ?? [];
        const nextQ = bucket.find((item) => !usedIds.has(item.id));
        if (nextQ) {
          usedIds.add(nextQ.id);
          selected.push({ questionId: nextQ.id, sectionName: sName });
          progressed = true;
        }
      }
      if (!progressed) break;
      subjIdx = (subjIdx + 1) % Math.max(1, subjectNames.length);
    }

    const totalMarks = selected.length * cfg.marksPerQuestion;

    let mock = await withRetry(() =>
      db.mockTest.findFirst({
        where: {
          examinationId: exam.id,
          category: "FULL_LENGTH",
          title: cfg.title,
        },
      })
    );

    if (!mock) {
      mock = await withRetry(() =>
        db.mockTest.create({
          data: {
            examinationId: exam.id,
            patternId: pattern?.id ?? null,
            title: cfg.title,
            category: "FULL_LENGTH",
            durationMinutes: cfg.durationMinutes,
            totalMarks,
            isSample: cfg.isSample,
          },
        })
      );
    } else {
      mock = await withRetry(() =>
        db.mockTest.update({
          where: { id: mock!.id },
          data: {
            patternId: pattern?.id ?? mock!.patternId,
            durationMinutes: cfg.durationMinutes,
            totalMarks,
            isSample: cfg.isSample,
          },
        })
      );
    }

    const existingLinks = await withRetry(() =>
      db.mockTestQuestion.findMany({
        where: { mockTestId: mock!.id },
        select: { questionId: true, position: true },
      })
    );

    const existingQIds = new Set(existingLinks.map((l) => l.questionId));
    let nextPos =
      existingLinks.reduce((maxP, l) => Math.max(maxP, l.position), 0) + 1;

    const toCreate = selected
      .filter((item) => !existingQIds.has(item.questionId))
      .map((item) => ({
        mockTestId: mock!.id,
        questionId: item.questionId,
        position: nextPos++,
        sectionName: item.sectionName,
      }));

    if (toCreate.length > 0) {
      await withRetry(() =>
        db.mockTestQuestion.createMany({
          data: toCreate,
          skipDuplicates: true,
        })
      );
    }

    console.log(
      `${exam.code}: "${mock.title}" ready (${selected.length}/${cfg.maxQuestions} target qns linked, +${toCreate.length} new links, totalMarks=${totalMarks}, ${cfg.durationMinutes}m).`
    );
  }

  console.log("Step 4 full-length mock test seeding complete.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });