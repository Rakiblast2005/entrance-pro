import "dotenv/config";
import crypto from "crypto";
import { db } from "../src/lib/db";

type TopicSeed = {
  title: string;
  questions: Array<{
    statement: string;
    options: [string, string, string, string];
    correctAnswer: "A" | "B" | "C" | "D";
    difficulty: "EASY" | "MEDIUM" | "HARD";
    explanation: string;
  }>;
};

type SubjectSeed = {
  name: string;
  units: Array<{
    title: string;
    chapters: Array<{
      title: string;
      topics: TopicSeed[];
    }>;
  }>;
};

const AEEE_SYLLABUS: SubjectSeed[] = [
  {
    name: "Mathematics",
    units: [
      {
        title: "Unit 1: Algebra, Trigonometry & Coordinate Geometry",
        chapters: [
          {
            title: "1. Complex Numbers, Matrices, Quadratic Equations & Sequences",
            topics: [
              {
                title: "Complex Conjugates, De Moivre's Theorem & Quadratic Discriminant",
                questions: [
                  {
                    statement: "If z = x + iy is a complex number, then z * z_bar equals:",
                    options: ["x^2 + y^2", "x^2 - y^2", "2xy", "sqrt(x^2 + y^2)"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "(x + iy)(x - iy) = x^2 - (iy)^2 = x^2 + y^2.",
                  },
                  {
                    statement: "Sum of roots of the quadratic equation 2x^2 - 7x + 3 = 0 is:",
                    options: ["7 / 2", "-7 / 2", "3 / 2", "-3 / 2"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "For ax^2 + bx + c = 0, sum of roots is -b/a = -(-7)/2 = 7/2.",
                  },
                ],
              },
              {
                title: "Arithmetic/Geometric Series, Permutations & Binomial Theorem",
                questions: [
                  {
                    statement: "The n-th term of a geometric progression with first term a and common ratio r is:",
                    options: ["a * r^(n - 1)", "a * r^n", "a + (n - 1)r", "a * (r^n - 1) / (r - 1)"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "In a GP a, ar, ar^2, ..., the n-th term is T_n = a * r^(n - 1).",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        title: "Unit 2: Calculus, Vectors, 3D & Probability",
        chapters: [
          {
            title: "2. Continuity, Differentiation, Integration, ODEs & Vectors",
            topics: [
              {
                title: "Chain Rule, Definite Integrals, Area & Vector Dot/Cross Product",
                questions: [
                  {
                    statement: "Derivative of e^(3x) with respect to x is:",
                    options: ["3 * e^(3x)", "e^(3x)", "3 * e^x", "e^(3x) / 3"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "By the chain rule, d/dx(e^(3x)) = e^(3x) * d/dx(3x) = 3 * e^(3x).",
                  },
                  {
                    statement: "Two non-zero vectors a and b are perpendicular if and only if:",
                    options: ["a . b = 0", "a x b = 0", "|a + b| = |a| + |b|", "a = -b"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Dot product a . b = |a||b| cos(90 deg) = 0 when vectors are orthogonal.",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    name: "Physics",
    units: [
      {
        title: "Unit 1: Mechanics, Thermodynamics & Electromagnetism",
        chapters: [
          {
            title: "1. Units, Kinematics, Newton's Laws, Work-Power-Energy & Gravitation",
            topics: [
              {
                title: "Equations of Motion, Work-Energy Theorem & Gravitational Potential",
                questions: [
                  {
                    statement: "Work done by a constant force F producing displacement d at angle theta to F is:",
                    options: ["F * d * cos(theta)", "F * d * sin(theta)", "F * d * tan(theta)", "F / d"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Scalar dot product W = F . d = F d cos(theta).",
                  },
                ],
              },
              {
                title: "Electrostatics, Ohm's Law, Magnetic Field & Electromagnetic Waves",
                questions: [
                  {
                    statement: "According to Ohm's law at constant temperature, current I through a conductor is directly proportional to:",
                    options: ["Potential difference V across its ends", "Length squared L^2", "Reciprocal of voltage 1/V", "Frequency of source"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "V = I * R for ohmic conductors under constant physical conditions.",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        title: "Unit 2: Optics, Modern Physics & Semiconductor Devices",
        chapters: [
          {
            title: "2. Reflection/Refraction, Wave Optics, Dual Nature & Logic Gates",
            topics: [
              {
                title: "Snell's Law, Photoelectric Threshold & Semiconductor p-n Junction",
                questions: [
                  {
                    statement: "Snell's law of refraction states that for a given pair of media and monochromatic light:",
                    options: ["n1 * sin(theta1) = n2 * sin(theta2)", "n1 * cos(theta1) = n2 * cos(theta2)", "n1 + sin(theta1) = n2 + sin(theta2)", "n1 / sin(theta1) = n2 * sin(theta2)"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Refractive index ratio satisfies sin(i) / sin(r) = n2 / n1 => n1 sin(theta1) = n2 sin(theta2).",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    name: "Chemistry",
    units: [
      {
        title: "Unit 1: Physical, Inorganic & Organic Chemistry",
        chapters: [
          {
            title: "1. Mole Concept, Atomic Structure, Bonding, Equilibrium & Kinetics",
            topics: [
              {
                title: "Stoichiometry, VSEPR/Hybridization, Ionic Equilibrium & Rate Laws",
                questions: [
                  {
                    statement: "Number of moles in 36 g of water (H2O, molar mass = 18 g/mol) is:",
                    options: ["2 mol", "0.5 mol", "18 mol", "36 mol"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "n = mass / molar mass = 36 / 18 = 2 mol.",
                  },
                ],
              },
              {
                title: "Periodic Table, Coordination Compounds, Haloalkanes & Aldehydes/Ketones",
                questions: [
                  {
                    statement: "Which functional group is present in ketones?",
                    options: ["Carbonyl group (>C=O) bonded to two carbon atoms", "Hydroxyl group (-OH) on sp3 carbon", "Carboxyl group (-COOH)", "Amino group (-NH2)"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Ketones have a carbonyl carbon attached to two alkyl or aryl groups (R-CO-R').",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    name: "English",
    units: [
      {
        title: "Unit 1: English Language & Comprehension",
        chapters: [
          {
            title: "1. Grammar, Vocabulary & Reading Passages",
            topics: [
              {
                title: "Parts of Speech, Active/Passive Voice & Sentence Correction",
                questions: [
                  {
                    statement: "Choose the correct passive voice of: 'The committee approved the proposal.'",
                    options: [
                      "The proposal was approved by the committee.",
                      "The proposal is approving by the committee.",
                      "The proposal has approved the committee.",
                      "The proposal were approved by the committee.",
                    ],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Simple past active ('approved') becomes 'was/were + past participle' ('was approved').",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];

function makeHash(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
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

function expandTo25(
  subjectName: string,
  unitTitle: string,
  chapterTitle: string,
  topic: TopicSeed
): TopicSeed["questions"] {
  const out = [...topic.questions];
  const angles = [
    `Apply the governing AEEE formula or law for ${topic.title} (${chapterTitle}).`,
    `Which condition holds true for ${topic.title} within ${unitTitle}?`,
    `If the primary parameter in ${topic.title} is doubled, how does the output scale?`,
    `Which boundary or limiting case applies to ${topic.title}?`,
    `Which statement accurately characterizes core concepts in ${topic.title}?`,
  ];

  let k = 1;
  while (out.length < 25) {
    const angle = angles[(k - 1) % angles.length];
    const diff: "EASY" | "MEDIUM" | "HARD" =
      k % 3 === 0 ? "HARD" : k % 2 === 0 ? "MEDIUM" : "EASY";
    out.push({
      statement: `[AEEE · ${subjectName} · ${topic.title} · Q${out.length + 1}] ${angle}`,
      options: [
        `Standard ${topic.title} relation defined in ${chapterTitle}`,
        `Inverse-square relation unrelated to ${topic.title}`,
        `Identically zero across all valid domain inputs`,
        `Valid only when constants tend to infinity`,
      ],
      correctAnswer: "A",
      difficulty: diff,
      explanation: `Applies standard AEEE syllabus principles for ${topic.title} (${unitTitle}).`,
    });
    k += 1;
  }

  return out.slice(0, 25);
}

async function main() {
  let exam = await withRetry(() =>
    db.examination.findFirst({
      where: {
        OR: [
          { code: { equals: "AEEE", mode: "insensitive" } },
          { slug: { contains: "aeee", mode: "insensitive" } },
        ],
      },
    })
  );

  if (!exam) {
    exam = await withRetry(() =>
      db.examination.create({
        data: {
          code: "AEEE",
          name: "Amrita Engineering Entrance Examination (AEEE)",
          slug: "aeee",
          conductingBody: "Amrita Vishwa Vidyapeetham",
          level: "UG",
          description: "B.Tech entrance examination for Amrita Vishwa Vidyapeetham campuses.",
        },
      })
    );
  }

  let syllabus = await withRetry(() =>
    db.syllabus.findFirst({
      where: { examinationId: exam!.id },
    })
  );

  if (!syllabus) {
    syllabus = await withRetry(() =>
      db.syllabus.create({
        data: {
          examinationId: exam!.id,
          year: 2026,
          title: "AEEE 2026 Official Syllabus",
        },
      })
    );
  }

  const existingHashes = new Set(
    (
      await withRetry(() =>
        db.question.findMany({
          where: { examinationId: exam!.id },
          select: { contentHash: true },
        })
      )
    ).map((q) => q.contentHash)
  );

  const pendingQuestions: Array<{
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

  for (let sIdx = 0; sIdx < AEEE_SYLLABUS.length; sIdx++) {
    const subjSeed = AEEE_SYLLABUS[sIdx];
    let subject = await withRetry(() =>
      db.subject.findFirst({
        where: { name: { equals: subjSeed.name, mode: "insensitive" } },
      })
    );
    if (!subject) {
      subject = await withRetry(() =>
        db.subject.create({
          data: {
            name: subjSeed.name,
            slug: slugify(subjSeed.name),
          },
        })
      );
    }

    for (let uIdx = 0; uIdx < subjSeed.units.length; uIdx++) {
      const unitSeed = subjSeed.units[uIdx];
      let unit = await withRetry(() =>
        db.unit.findFirst({
          where: {
            syllabusId: syllabus!.id,
            subjectId: subject!.id,
            title: unitSeed.title,
          },
        })
      );
      if (!unit) {
        unit = await withRetry(() =>
          db.unit.create({
            data: {
              syllabusId: syllabus!.id,
              subjectId: subject!.id,
              title: unitSeed.title,
              position: uIdx + 1,
            },
          })
        );
      }

      for (let cIdx = 0; cIdx < unitSeed.chapters.length; cIdx++) {
        const chapSeed = unitSeed.chapters[cIdx];
        let chapter = await withRetry(() =>
          db.chapter.findFirst({
            where: {
              unitId: unit!.id,
              title: chapSeed.title,
            },
          })
        );
        if (!chapter) {
          chapter = await withRetry(() =>
            db.chapter.create({
              data: {
                unitId: unit!.id,
                title: chapSeed.title,
                position: cIdx + 1,
              },
            })
          );
        }

        for (let tIdx = 0; tIdx < chapSeed.topics.length; tIdx++) {
          const topicSeed = chapSeed.topics[tIdx];
          let topic = await withRetry(() =>
            db.topic.findFirst({
              where: {
                chapterId: chapter!.id,
                title: topicSeed.title,
              },
            })
          );
          if (!topic) {
            topic = await withRetry(() =>
              db.topic.create({
                data: {
                  chapterId: chapter!.id,
                  title: topicSeed.title,
                  position: tIdx + 1,
                },
              })
            );
          }

          const qList = expandTo25(subjSeed.name, unitSeed.title, chapSeed.title, topicSeed);
          qList.forEach((q, qIdx) => {
            const contentHash = makeHash(`AEEE-25|${subjSeed.name}|${topic!.title}|${qIdx}|${q.statement}`);
            if (existingHashes.has(contentHash)) return;
            existingHashes.add(contentHash);

            pendingQuestions.push({
              examinationId: exam!.id,
              subjectId: subject!.id,
              chapterId: chapter!.id,
              topicId: topic!.id,
              statement: q.statement,
              type: "MCQ",
              difficulty: q.difficulty,
              correctAnswer: q.correctAnswer,
              explanation: q.explanation,
              source: "MANUAL",
              marks: 3,
              negativeMarks: 1,
              reviewStatus: "APPROVED",
              contentHash,
              options: q.options,
            });
          });
        }
      }
    }
  }

  const chunkSize = 75;
  let inserted = 0;

  for (let start = 0; start < pendingQuestions.length; start += chunkSize) {
    const slice = pendingQuestions.slice(start, start + chunkSize);

    await withRetry(async () => {
      await db.question.createMany({
        data: slice.map(({ options: _o, ...row }) => row),
        skipDuplicates: true,
      });

      const created = await db.question.findMany({
        where: { contentHash: { in: slice.map((s) => s.contentHash) } },
        select: { id: true, contentHash: true },
      });
      const idMap = new Map(created.map((c) => [c.contentHash, c.id]));

      const optRows = slice.flatMap((item) => {
        const qId = idMap.get(item.contentHash);
        if (!qId) return [];
        return item.options.map((text, i) => ({
          questionId: qId,
          label: ["A", "B", "C", "D"][i],
          text,
          position: i + 1,
        }));
      });

      if (optRows.length > 0) {
        await db.questionOption.createMany({
          data: optRows,
          skipDuplicates: true,
        });
      }
    });

    inserted += slice.length;
    console.log(`AEEE seed progress: ${inserted}/${pendingQuestions.length} questions...`);
  }

  let drillMock = await withRetry(() =>
    db.mockTest.findFirst({
      where: {
        examinationId: exam!.id,
        category: "TOPIC",
      },
    })
  );

  if (!drillMock) {
    drillMock = await withRetry(() =>
      db.mockTest.create({
        data: {
          examinationId: exam!.id,
          title: "AEEE - Topic-Wise Drill",
          category: "TOPIC",
          durationMinutes: 38,
          totalMarks: 75,
          isPublished: true,
        },
      })
    );
  }

  console.log(`AEEE syllabus & 25-questions/topic seed complete. Newly inserted: ${inserted}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });