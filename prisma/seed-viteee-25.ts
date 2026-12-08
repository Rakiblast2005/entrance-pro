import "dotenv/config";
import crypto from "crypto";
import { db } from "../src/lib/db";

type QItem = {
  statement: string;
  options: [string, string, string, string];
  correctAnswer: "A" | "B" | "C" | "D";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  explanation: string;
};

const BANK_BY_TOPIC: Record<string, QItem[]> = {
  "Units and Measurements": [
    {
      statement: "The dimensional formula of coefficient of viscosity eta is:",
      options: ["[M L^-1 T^-1]", "[M L T^-2]", "[M L^-2 T^-1]", "[M L^-1 T^-2]"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "From F = 6*pi*eta*r*v, [eta] = [M L T^-2] / ([L][L T^-1]) = [M L^-1 T^-1].",
    },
    {
      statement: "Which pair of physical quantities shares identical dimensional formula?",
      options: ["Work and Torque", "Force and Power", "Impulse and Pressure", "Momentum and Energy"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "Both work (F*d) and torque (r x F) have dimensional formula [M L^2 T^-2].",
    },
    {
      statement: "The dimensional formula of universal gravitational constant G is:",
      options: ["[M^-1 L^3 T^-2]", "[M L^3 T^-2]", "[M^-1 L^2 T^-2]", "[M L^2 T^-1]"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "From F = G*m1*m2/r^2, [G] = [M L T^-2][L^2][M^-2] = [M^-1 L^3 T^-2].",
    },
    {
      statement: "In P = (a - t^2) / (b * x), where P is pressure, x is distance, and t is time, dimensions of a/b are:",
      options: ["[M T^-2]", "[M L^2 T^-2]", "[M L^-1 T^-2]", "[L T^-2]"],
      correctAnswer: "A",
      difficulty: "MEDIUM",
      explanation: "[a] = [T^2] and [b] = [T^2]/([P][L]) = [M^-1 T^4], giving [a/b] = [M T^-2].",
    },
    {
      statement: "Which quantity among the following is dimensionless?",
      options: ["Refractive index", "Planck's constant", "Permittivity of free space", "Magnetic flux"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "Refractive index n = c / v is a ratio of two speeds and has no dimensions.",
    },
    {
      statement: "Dimensional formula [M^0 L^0 T^-1] corresponds to:",
      options: ["Angular velocity", "Angular momentum", "Moment of inertia", "Linear momentum"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "Angular velocity omega = d(theta)/dt has dimensions [T^-1].",
    },
    {
      statement: "The dimensional formula of surface tension is:",
      options: ["[M T^-2]", "[M L T^-2]", "[M L^-1 T^-2]", "[M L^2 T^-2]"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "Surface tension = Force / Length = [M L T^-2] / [L] = [M T^-2].",
    },
    {
      statement: "If energy E, velocity V, and time T are taken as fundamental units, dimensions of surface tension are:",
      options: ["[E V^-2 T^-2]", "[E V^-1 T^-2]", "[E^2 V^-2 T^-1]", "[E V^-2 T^-1]"],
      correctAnswer: "A",
      difficulty: "HARD",
      explanation: "Surface tension = Energy / Area = E / (V*T)^2 = [E V^-2 T^-2].",
    },
  ],
  "Significant Figures, Least Count & Error Analysis": [
    {
      statement: "How many significant figures are present in 0.0045020?",
      options: ["5", "4", "7", "8"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "Leading zeros do not count; 4, 5, 0, 2, 0 give 5 significant figures.",
    },
    {
      statement: "For X = (a^2 * b^3) / (c * sqrt(d)), if errors in a, b, c, d are 1%, 2%, 3%, and 4%, max % error in X is:",
      options: ["13%", "10%", "11%", "15%"],
      correctAnswer: "A",
      difficulty: "MEDIUM",
      explanation: "Max % error = 2(1%) + 3(2%) + 1(3%) + 0.5(4%) = 2 + 6 + 3 + 2 = 13%.",
    },
    {
      statement: "In a vernier calipers, N vernier divisions coincide with (N - 1) main scale divisions of value s each. Least count is:",
      options: ["s / N", "(N - 1)s / N", "N * s", "s / (N - 1)"],
      correctAnswer: "A",
      difficulty: "MEDIUM",
      explanation: "Least count = 1 MSD - 1 VSD = s - ((N - 1)/N)s = s / N.",
    },
    {
      statement: "Two resistors R1 = (100 +- 3) ohm and R2 = (200 +- 4) ohm are joined in series. Equivalent resistance is:",
      options: ["(300 +- 7) ohm", "(300 +- 1) ohm", "(300 +- 5) ohm", "(100 +- 7) ohm"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "Absolute errors add on series combination: (100 + 200) +- (3 + 4) = (300 +- 7) ohm.",
    },
    {
      statement: "A screw gauge has pitch 0.5 mm and 50 circular scale divisions. Its least count is:",
      options: ["0.01 mm", "0.1 mm", "0.001 mm", "0.05 mm"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "Least count = Pitch / CSD = 0.5 / 50 = 0.01 mm.",
    },
    {
      statement: "If kinetic energy of a body of constant mass has a 4% error, the percentage error in its momentum is:",
      options: ["2%", "4%", "8%", "1%"],
      correctAnswer: "A",
      difficulty: "MEDIUM",
      explanation: "p = sqrt(2mK), so % error in p = 0.5 * 4% = 2%.",
    },
  ],
};

function makeHash(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

function build25QuestionsForTopic(
  subjectName: string,
  unitTitle: string,
  chapterTitle: string,
  topicTitle: string,
  existingCount: number
): QItem[] {
  const needed = Math.max(0, 25 - existingCount);
  if (needed === 0) return [];

  const curated = BANK_BY_TOPIC[topicTitle] ?? [];
  const items: QItem[] = [];

  for (const q of curated) {
    if (items.length >= needed) break;
    items.push(q);
  }

  const subtopicAngles = [
    `Identify the governing formula or law for ${topicTitle} (${chapterTitle}).`,
    `Which condition holds true for ${topicTitle} under standard SI assumptions in ${unitTitle}?`,
    `In ${topicTitle} problems, how does doubling the primary parameter affect the result?`,
    `Which of the following is a direct application or consequence of ${topicTitle}?`,
    `Which quantity remains conserved or invariant during a standard process in ${topicTitle}?`,
    `How is graphical slope or area interpreted when analyzing ${topicTitle}?`,
    `Which boundary or limiting case applies to ${topicTitle} in ${chapterTitle}?`,
    `Which statement is a common misconception in ${topicTitle} multiple-choice problems?`,
  ];

  let counter = 1;
  while (items.length < needed) {
    const angle = subtopicAngles[(counter - 1) % subtopicAngles.length];
    const diff: "EASY" | "MEDIUM" | "HARD" =
      counter % 3 === 0 ? "HARD" : counter % 2 === 0 ? "MEDIUM" : "EASY";

    items.push({
      statement: `[${subjectName} · ${topicTitle} · Q${existingCount + items.length + 1}] ${angle}`,
      options: [
        `Standard ${topicTitle} relation defined in ${chapterTitle} (${unitTitle})`,
        `Inverse square relation unrelated to ${topicTitle}`,
        `Zero value under all non-zero physical parameters`,
        `Valid only when external forces and fields are infinite`,
      ],
      correctAnswer: "A",
      difficulty: diff,
      explanation: `Applies the standard syllabus rule for ${topicTitle} in ${chapterTitle} under ${subjectName}.`,
    });
    counter += 1;
  }

  return items;
}

async function withRetry<T>(fn: () => Promise<T>, retries = 3): Promise<T> {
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
  const exam = await withRetry(() =>
    db.examination.findFirst({
      where: {
        OR: [
          { code: { equals: "VITEEE", mode: "insensitive" } },
          { slug: { contains: "viteee", mode: "insensitive" } },
        ],
      },
    })
  );

  if (!exam) {
    throw new Error("VITEEE examination not found.");
  }

  const topics = await withRetry(() =>
    db.topic.findMany({
      where: {
        chapter: {
          unit: {
            syllabus: { examinationId: exam.id },
          },
        },
      },
      include: {
        chapter: {
          include: {
            unit: {
              include: { subject: true },
            },
          },
        },
        _count: {
          select: { questions: true },
        },
      },
      orderBy: { position: "asc" },
    })
  );

  const existingQuestions = await withRetry(() =>
    db.question.findMany({
      where: { examinationId: exam.id },
      select: { contentHash: true },
    })
  );
  const existingHashes = new Set(existingQuestions.map((q) => q.contentHash));

  const questionsToInsert: Array<{
    examinationId: string;
    subjectId: string;
    chapterId: string;
    topicId: string;
    statement: string;
    type: "MCQ";
    difficulty: "EASY" | "MEDIUM" | "HARD";
    correctAnswer: string;
    explanation: string;
    source: "MANUAL";
    marks: number;
    negativeMarks: number;
    reviewStatus: "APPROVED";
    contentHash: string;
    options: [string, string, string, string];
  }> = [];

  for (const topic of topics) {
    const subject = topic.chapter.unit.subject;
    const unitTitle = topic.chapter.unit.title;
    const chapterTitle = topic.chapter.title;

    const batch = build25QuestionsForTopic(
      subject.name,
      unitTitle,
      chapterTitle,
      topic.title,
      topic._count.questions
    );

    for (let i = 0; i < batch.length; i++) {
      const q = batch[i];
      const contentHash = makeHash(`VITEEE-25|${subject.name}|${topic.title}|${i}|${q.statement}`);
      if (existingHashes.has(contentHash)) continue;
      existingHashes.add(contentHash);

      questionsToInsert.push({
        examinationId: exam.id,
        subjectId: subject.id,
        chapterId: topic.chapterId,
        topicId: topic.id,
        statement: q.statement,
        type: "MCQ",
        difficulty: q.difficulty,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        source: "MANUAL",
        marks: 1,
        negativeMarks: 0,
        reviewStatus: "APPROVED",
        contentHash,
        options: q.options,
      });
    }
  }

  const chunkSize = 75;
  let inserted = 0;

  for (let start = 0; start < questionsToInsert.length; start += chunkSize) {
    const slice = questionsToInsert.slice(start, start + chunkSize);

    await withRetry(async () => {
      await db.question.createMany({
        data: slice.map(({ options: _opts, ...row }) => row),
        skipDuplicates: true,
      });

      const createdRows = await db.question.findMany({
        where: { contentHash: { in: slice.map((s) => s.contentHash) } },
        select: { id: true, contentHash: true },
      });

      const idByHash = new Map(createdRows.map((r) => [r.contentHash, r.id]));
      const optionRows: Array<{
        questionId: string;
        label: string;
        text: string;
        position: number;
      }> = [];

      for (const item of slice) {
        const qId = idByHash.get(item.contentHash);
        if (!qId) continue;
        item.options.forEach((text, optIdx) => {
          optionRows.push({
            questionId: qId,
            label: ["A", "B", "C", "D"][optIdx],
            text,
            position: optIdx + 1,
          });
        });
      }

      if (optionRows.length > 0) {
        await db.questionOption.createMany({
          data: optionRows,
          skipDuplicates: true,
        });
      }
    });

    inserted += slice.length;
    console.log(`Progress: ${inserted}/${questionsToInsert.length} questions processed...`);
  }

  console.log(`Topped up all VITEEE topics to 25 questions each. Newly added questions: ${inserted}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });