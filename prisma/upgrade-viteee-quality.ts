import "dotenv/config";
import crypto from "crypto";
import { db } from "../src/lib/db";

type RealQ = {
  statement: string;
  options: [string, string, string, string];
  correctAnswer: "A" | "B" | "C" | "D";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  explanation: string;
};

const REAL_TOPIC_MCQS: Record<string, RealQ[]> = {
  "Indefinite/Definite Integrals, Area Under Curves & First-Order ODEs": [
    {
      statement: "Evaluate integral from 0 to pi/2 of ln(tan x) dx using King's property:",
      options: ["0", "pi/2", "-pi/2", "ln 2"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "Let I = int_0^{pi/2} ln(tan x) dx. By King's property, I = int_0^{pi/2} ln(cot x) dx = -I => 2I = 0 => I = 0.",
    },
    {
      statement: "The value of integral from 0 to pi/2 of sin^3(x) / (sin^3(x) + cos^3(x)) dx is:",
      options: ["pi/4", "pi/2", "pi/8", "1"],
      correctAnswer: "A",
      explanation: "EASY",
      explanation: "Adding I and int_0^{pi/2} cos^3(x)/(sin^3 x + cos^3 x) dx gives int_0^{pi/2} 1 dx = pi/2, so 2I = pi/2 => I = pi/4.",
    },
    {
      statement: "Using integration by parts (ILATE rule), integral of x * e^x dx is:",
      options: ["e^x (x - 1) + C", "e^x (x + 1) + C", "x * e^x + C", "(x^2 / 2) e^x + C"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "int x e^x dx = x e^x - int e^x dx = x e^x - e^x + C = e^x (x - 1) + C.",
    },
    {
      statement: "The area of the region bounded by the parabola y^2 = 4ax and its latus rectum x = a is:",
      options: ["8 a^2 / 3", "4 a^2 / 3", "2 a^2 / 3", "16 a^2 / 3"],
      correctAnswer: "A",
      difficulty: "MEDIUM",
      explanation: "Area = 2 * int_0^a 2*sqrt(a)*sqrt(x) dx = 4*sqrt(a) * [(2/3) x^{3/2}]_0^a = 8 a^2 / 3.",
    },
    {
      statement: "What is the integrating factor (IF) of the linear differential equation x (dy/dx) + 2y = x^2 (x > 0)?",
      options: ["x^2", "x", "2x", "ln x"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "Divide by x: dy/dx + (2/x)y = x. Integrating factor is exp(int (2/x) dx) = exp(2 ln x) = x^2.",
    },
    {
      statement: "Evaluate integral from -1 to 1 of (x^3 + x * cos x + sin^5 x) dx:",
      options: ["0", "2", "1", "-2"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "x^3, x cos x, and sin^5 x are all odd functions on [-1, 1], so the definite integral is 0.",
    },
    {
      statement: "Evaluate integral from 0 to pi of x * sin x dx:",
      options: ["pi", "pi/2", "2*pi", "0"],
      correctAnswer: "A",
      difficulty: "MEDIUM",
      explanation: "By parts: [-x cos x]_0^pi + int_0^pi cos x dx = (pi * 1 - 0) + [sin x]_0^pi = pi + 0 = pi.",
    },
    {
      statement: "Area enclosed between y = x^2 and y = x in the first quadrant is:",
      options: ["1/6", "1/3", "1/2", "2/3"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "Points of intersection are (0,0) and (1,1). Area = int_0^1 (x - x^2) dx = [x^2/2 - x^3/3]_0^1 = 1/6.",
    },
    {
      statement: "General solution of the linear differential equation dy/dx + y cot x = 2 cos x (sin x > 0) is:",
      options: ["y sin x = sin^2 x + C", "y cos x = sin^2 x + C", "y sin x = cos^2 x + C", "y / sin x = x + C"],
      correctAnswer: "A",
      difficulty: "HARD",
      explanation: "IF = exp(int cot x dx) = sin x. Multiplying gives d(y sin x)/dx = 2 sin x cos x = sin(2x), so y sin x = -cos(2x)/2 + C1 = sin^2 x + C.",
    },
    {
      statement: "Value of integral from 0 to pi/2 of ln(sin x) dx is:",
      options: ["-(pi / 2) ln 2", "(pi / 2) ln 2", "-(pi / 4) ln 2", "0"],
      correctAnswer: "A",
      difficulty: "MEDIUM",
      explanation: "Standard definite integral result: int_0^{pi/2} ln(sin x) dx = -(pi/2) ln 2.",
    },
    {
      statement: "Evaluate integral of e^x (tan x + sec^2 x) dx:",
      options: ["e^x tan x + C", "e^x sec^2 x + C", "e^x (tan x - sec x) + C", "tan x + C"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "Since d/dx(tan x) = sec^2 x, int e^x [f(x) + f'(x)] dx = e^x f(x) + C = e^x tan x + C.",
    },
    {
      statement: "Area bounded by the curve y = sin x from x = 0 to x = pi and the x-axis is:",
      options: ["2", "1", "4", "pi"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "Area = int_0^pi sin x dx = [-cos x]_0^pi = -(-1) - (-1) = 2.",
    },
    {
      statement: "If I_n = int_0^{pi/2} sin^n x dx for n >= 2, the reduction formula is:",
      options: ["I_n = ((n - 1)/n) I_{n-2}", "I_n = (n/(n - 1)) I_{n-2}", "I_n = ((n + 1)/n) I_{n-2}", "I_n = (1/n) I_{n-1}"],
      correctAnswer: "A",
      difficulty: "MEDIUM",
      explanation: "Reduction formula for sin^n x on [0, pi/2] gives I_n = ((n - 1)/n) I_{n-2}.",
    },
    {
      statement: "Which differential equation is linear in y?",
      options: ["dy/dx + P(x)y = Q(x)", "(dy/dx)^2 + y = x", "y (dy/dx) + x = 0", "d^2y/dx^2 + y^2 = 0"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "In a first-order linear ODE, y and dy/dx appear only to the first degree with no y*dy/dx product.",
    },
    {
      statement: "Evaluate integral from 0 to 1 of x * e^{x^2} dx:",
      options: ["(e - 1) / 2", "e - 1", "(e + 1) / 2", "e / 2"],
      correctAnswer: "A",
      difficulty: "MEDIUM",
      explanation: "Let u = x^2 => du = 2x dx. Integral = (1/2) int_0^1 e^u du = 0.5(e - 1).",
    },
    {
      statement: "Area enclosed between the curves y^2 = 4x and x^2 = 4y is:",
      options: ["16 / 3", "8 / 3", "32 / 3", "4 / 3"],
      correctAnswer: "A",
      difficulty: "MEDIUM",
      explanation: "Intersection at (0,0) and (4,4). Area = int_0^4 (2*sqrt(x) - x^2/4) dx = 32/3 - 16/3 = 16/3.",
    },
    {
      statement: "Value of integral from 0 to pi of sin^2(x) dx is:",
      options: ["pi / 2", "pi / 4", "pi", "0"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "int_0^pi ((1 - cos 2x)/2) dx = pi / 2.",
    },
    {
      statement: "Using integration by parts, integral of ln x dx (for x > 0) is:",
      options: ["x ln x - x + C", "x ln x + x + C", "1 / x + C", "(ln x)^2 / 2 + C"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "Take u = ln x, dv = dx: int ln x dx = x ln x - int (1/x)*x dx = x ln x - x + C.",
    },
    {
      statement: "By King's property, int_a^b f(x) dx equals:",
      options: ["int_a^b f(a + b - x) dx", "int_a^b f(a - b + x) dx", "-int_a^b f(a + b - x) dx", "int_a^b f(x - a) dx"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "Substituting t = a + b - x preserves bounds [a, b] with a minus sign from dt = -dx, yielding int_a^b f(a+b-x) dx.",
    },
    {
      statement: "Solution of dy/dx + 2y = e^{-2x} is:",
      options: ["y e^{2x} = x + C", "y e^{-2x} = x + C", "y e^{2x} = e^{-2x} + C", "y = x e^{-2x} + C"],
      correctAnswer: "A",
      difficulty: "MEDIUM",
      explanation: "IF = e^{2x}. Multiplying gives d(y e^{2x})/dx = 1 => y e^{2x} = x + C.",
    },
    {
      statement: "Evaluate integral from 0 to 1 of 1 / (1 + x^2) dx:",
      options: ["pi / 4", "pi / 2", "pi / 6", "1"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "int_0^1 dx/(1 + x^2) = [arctan x]_0^1 = pi/4 - 0 = pi/4.",
    },
    {
      statement: "Area bounded by y = |x| and y = 2 is:",
      options: ["4", "2", "8", "1"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "Triangle with vertices (-2,2), (2,2), and (0,0) has base 4 and height 2: Area = 0.5 * 4 * 2 = 4.",
    },
    {
      statement: "Evaluate integral of (e^{x} sin x + e^x cos x) dx:",
      options: ["e^x sin x + C", "e^x cos x + C", "-e^x sin x + C", "e^x (sin x - cos x) + C"],
      correctAnswer: "A",
      difficulty: "EASY",
      explanation: "Product rule gives d/dx(e^x sin x) = e^x sin x + e^x cos x.",
    },
    {
      statement: "Value of integral from 0 to pi/4 of tan^2(x) dx is:",
      options: ["1 - pi / 4", "pi / 4 - 1", "1 + pi / 4", "pi / 4"],
      correctAnswer: "A",
      difficulty: "MEDIUM",
      explanation: "tan^2 x = sec^2 x - 1; integral on [0, pi/4] = [tan x - x]_0^{pi/4} = 1 - pi/4.",
    },
    {
      statement: "If dy/dx + (2/x)y = 4x (x > 0) and y(1) = 2, then y(2) equals:",
      options: ["17 / 4", "15 / 4", "4", "9 / 2"],
      correctAnswer: "A",
      difficulty: "HARD",
      explanation: "IF = x^2 => d(x^2 y)/dx = 4x^3 => x^2 y = x^4 + C. Using y(1) = 2 gives 2 = 1 + C => C = 1. At x = 2, 4 y(2) = 17 => y(2) = 17/4.",
    },
  ],
};

function makeHash(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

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

function findMatchingTopic<T extends { title: string }>(topics: T[], key: string): T | undefined {
  const normKey = key.toLowerCase().trim();
  const exact = topics.find((t) => t.title.toLowerCase().trim() === normKey);
  if (exact) return exact;

  const partial = topics.find(
    (t) =>
      t.title.toLowerCase().includes(normKey) ||
      normKey.includes(t.title.toLowerCase().trim())
  );
  if (partial) return partial;

  if (normKey.includes("integr") || normKey.includes("ode")) {
    return topics.find((t) => {
      const lower = t.title.toLowerCase();
      return lower.includes("integr") || lower.includes("ode");
    });
  }

  return undefined;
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

  if (!exam) throw new Error("VITEEE examination not found.");

  const allTopics = await withRetry(() =>
    db.topic.findMany({
      where: {
        chapter: { unit: { syllabus: { examinationId: exam.id } } },
      },
      include: {
        chapter: { include: { unit: { include: { subject: true } } } },
      },
    })
  );

  let updatedTopics = 0;

  for (const [topicTitle, realList] of Object.entries(REAL_TOPIC_MCQS)) {
    const topic = findMatchingTopic(allTopics, topicTitle);

    if (!topic) {
      console.warn(`Topic not found for key: "${topicTitle}"`);
      continue;
    }

    await withRetry(() =>
      db.question.deleteMany({
        where: {
          examinationId: exam.id,
          topicId: topic.id,
        },
      })
    );

    const subject = topic.chapter.unit.subject;
    const rows = realList.slice(0, 25).map((q, idx) => ({
      examinationId: exam.id,
      subjectId: subject.id,
      chapterId: topic.chapterId,
      topicId: topic.id,
      statement: q.statement,
      type: "MCQ" as const,
      difficulty: q.difficulty,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
      source: "MANUAL" as const,
      marks: 1,
      negativeMarks: 0,
      reviewStatus: "APPROVED" as const,
      contentHash: makeHash(`VITEEE-REAL|${subject.name}|${topic.title}|${idx}|${q.statement}`),
      options: q.options,
    }));

    await withRetry(async () => {
      await db.question.createMany({
        data: rows.map(({ options: _o, ...r }) => r),
        skipDuplicates: true,
      });

      const created = await db.question.findMany({
        where: { contentHash: { in: rows.map((r) => r.contentHash) } },
        select: { id: true, contentHash: true },
      });
      const idMap = new Map(created.map((c) => [c.contentHash, c.id]));

      const optData = rows.flatMap((r) => {
        const qId = idMap.get(r.contentHash);
        if (!qId) return [];
        return r.options.map((text, i) => ({
          questionId: qId,
          label: ["A", "B", "C", "D"][i],
          text,
          position: i + 1,
        }));
      });

      if (optData.length > 0) {
        await db.questionOption.createMany({ data: optData, skipDuplicates: true });
      }
    });

    updatedTopics += 1;
    console.log(`Upgraded "${topic.title}" with ${rows.length} authentic MCQs.`);
  }

  console.log(`Step 2A batch complete. Topics upgraded: ${updatedTopics}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });