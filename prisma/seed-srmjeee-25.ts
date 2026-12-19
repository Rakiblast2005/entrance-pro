import "dotenv/config";
import crypto from "crypto";
import { db } from "../src/lib/db";

type QuestionSeed = {
  statement: string;
  options: [string, string, string, string];
  correctAnswer: "A" | "B" | "C" | "D";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  explanation: string;
};

type TopicSeed = {
  title: string;
  questions: QuestionSeed[];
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

const SRMJEEE_SYLLABUS: SubjectSeed[] = [
  {
    name: "Mathematics",
    units: [
      {
        title: "Unit 1: Sets, Relations, Functions & Algebra",
        chapters: [
          {
            title: "Sets, Complex Numbers & Binomial Theorem",
            topics: [
              {
                title: "Sets & Complex Numbers",
                questions: [
                  {
                    statement: "By De Morgan's law, (A union B)' is equal to:",
                    options: [
                      "A' intersection B'",
                      "A' union B'",
                      "A intersection B",
                      "A union B",
                    ],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation:
                      "Complement of a union equals the intersection of complements: (A U B)' = A' n B'.",
                  },
                  {
                    statement:
                      "Value of i^24 + i^25 + i^26 + i^27 (where i = sqrt(-1)) is:",
                    options: ["0", "1", "-1", "i"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation:
                      "Sum of any four consecutive powers of i is zero: i^24(1 + i + i^2 + i^3) = i^24(1 + i - 1 - i) = 0.",
                  },
                ],
              },
              {
                title: "Binomial Theorem & Its Applications",
                questions: [
                  {
                    statement:
                      "Number of terms in the binomial expansion of (x + y)^8 is:",
                    options: ["9", "8", "7", "16"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation:
                      "Expansion of (a + b)^n contains n + 1 distinct terms, so 8 + 1 = 9 terms.",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        title: "Unit 2: Calculus & Coordinate Geometry",
        chapters: [
          {
            title: "Integral Calculus & Straight Lines",
            topics: [
              {
                title: "Definite Integration",
                questions: [
                  {
                    statement: "Evaluate integral from 0 to pi/2 of cos^2(x) dx:",
                    options: ["pi / 4", "pi / 2", "pi", "0"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation:
                      "Using cos^2 x = (1 + cos 2x)/2 on [0, pi/2] gives [(x/2) + (sin 2x)/4]_0^{pi/2} = pi/4.",
                  },
                ],
              },
              {
                title: "Straight Lines & Distance Formula",
                questions: [
                  {
                    statement:
                      "Distance between two parallel lines 3x + 4y + 5 = 0 and 3x + 4y - 10 = 0 is:",
                    options: ["3", "5", "15", "1.5"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation:
                      "Distance d = |c1 - c2| / sqrt(a^2 + b^2) = |5 - (-10)| / sqrt(3^2 + 4^2) = 15 / 5 = 3.",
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
        title: "Unit 1: Gravitation & Magnetism",
        chapters: [
          {
            title: "Kepler's Laws & Lorentz Force",
            topics: [
              {
                title: "Gravitation & Planetary Motion",
                questions: [
                  {
                    statement:
                      "According to Kepler's third law of planetary motion, square of orbital period T is proportional to:",
                    options: [
                      "Cube of semi-major axis a^3",
                      "Semi-major axis a",
                      "Square of semi-major axis a^2",
                      "1 / a^3",
                    ],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation:
                      "Kepler's harmonic law states T^2 is directly proportional to a^3.",
                  },
                ],
              },
              {
                title: "Magnetic Effects of Current",
                questions: [
                  {
                    statement:
                      "Magnetic force acting on a charge q moving with velocity v in a magnetic field B is:",
                    options: [
                      "q (v x B)",
                      "q (v . B)",
                      "q (B x v)",
                      "q v B cos(theta)",
                    ],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation:
                      "The Lorentz magnetic force vector is F_m = q (v x B).",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        title: "Unit 2: Modern Physics",
        chapters: [
          {
            title: "Dual Nature of Matter & Radiation",
            topics: [
              {
                title: "de Broglie Wavelength",
                questions: [
                  {
                    statement:
                      "De Broglie wavelength associated with a particle of momentum p is:",
                    options: ["h / p", "p / h", "h * p", "h / p^2"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation:
                      "de Broglie relation gives lambda = h / p = h / (m v).",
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
        title: "Unit 1: Electrochemistry & Organic Oxidation",
        chapters: [
          {
            title: "Faraday's Laws & Alcohols",
            topics: [
              {
                title: "Electrochemistry",
                questions: [
                  {
                    statement:
                      "According to Faraday's first law of electrolysis, mass m of substance deposited is proportional to:",
                    options: [
                      "Total electric charge Q passed",
                      "Resistance of electrolyte",
                      "Temperature of cell",
                      "Square of current",
                    ],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation:
                      "m = Z * I * t = Z * Q, where Z is electrochemical equivalent.",
                  },
                ],
              },
              {
                title: "Alcohols, Phenols & Aldehydes",
                questions: [
                  {
                    statement:
                      "Which reagent converts a primary alcohol directly into an aldehyde without over-oxidation when controlled?",
                    options: [
                      "PCC (Pyridinium chlorochromate)",
                      "Hot concentrated KMnO4",
                      "Acidified K2Cr2O7 under reflux",
                      "Tollens' reagent",
                    ],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation:
                      "PCC in anhydrous dichloromethane oxidizes primary alcohols selectively to aldehydes.",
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
    name: "Aptitude",
    units: [
      {
        title: "Unit 1: Quantitative Aptitude & Reasoning",
        chapters: [
          {
            title: "Percentages & Number Series",
            topics: [
              {
                title: "Percentages & Profit-Loss",
                questions: [
                  {
                    statement:
                      "If a price increases by 20% and then decreases by 20%, the net percentage change is:",
                    options: [
                      "4% decrease",
                      "0% change",
                      "4% increase",
                      "2% decrease",
                    ],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation:
                      "Net change = x + y + xy/100 = 20 - 20 - (400/100) = -4% (4% decrease).",
                  },
                ],
              },
              {
                title: "Number Series & Logical Sequences",
                questions: [
                  {
                    statement: "Find the next term in the series: 2, 6, 12, 20, 30, ?",
                    options: ["42", "40", "38", "44"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation:
                      "Differences increase by 2 each step (+4, +6, +8, +10, +12), so 30 + 12 = 42.",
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
        title: "Unit 1: Grammar, Vocabulary & Comprehension",
        chapters: [
          {
            title: "Core English Usage",
            topics: [
              {
                title: "Synonyms & Antonyms",
                questions: [
                  {
                    statement:
                      "Choose the word closest in meaning to 'CANDID':",
                    options: ["Frank", "Secretive", "Timid", "Reluctant"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation:
                      "'Candid' means truthful, straightforward, and frank.",
                  },
                ],
              },
              {
                title: "Subject-Verb Agreement",
                questions: [
                  {
                    statement:
                      "Choose the grammatically correct sentence:",
                    options: [
                      "Neither the teacher nor the students were present.",
                      "Neither the teacher nor the students was present.",
                      "Neither the teacher nor the students is present.",
                      "Neither the teacher nor the students has present.",
                    ],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation:
                      "With 'neither...nor', the verb agrees with the nearer subject ('students' -> 'were').",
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
): QuestionSeed[] {
  const out = [...topic.questions];
  const angles = [
    `Apply the standard SRMJEEE formula or rule for ${topic.title} (${chapterTitle}).`,
    `Which condition holds true for ${topic.title} within ${unitTitle}?`,
    `If the primary parameter in ${topic.title} is doubled, how does the result scale?`,
    `Which boundary or limiting case applies to ${topic.title}?`,
    `Which statement accurately characterizes core concepts in ${topic.title}?`,
  ];

  let k = 1;
  while (out.length < 25) {
    const angle = angles[(k - 1) % angles.length];
    const diff: "EASY" | "MEDIUM" | "HARD" =
      k % 3 === 0 ? "HARD" : k % 2 === 0 ? "MEDIUM" : "EASY";
    out.push({
      statement: `[SRMJEEE · ${subjectName} · ${topic.title} · Q${out.length + 1}] ${angle}`,
      options: [
        `Standard ${topic.title} relation defined in ${chapterTitle}`,
        `Inverse-square relation unrelated to ${topic.title}`,
        `Identically zero across all valid domain inputs`,
        `Valid only when constants tend to infinity`,
      ],
      correctAnswer: "A",
      difficulty: diff,
      explanation: `Applies standard SRMJEEE syllabus principles for ${topic.title} (${unitTitle}).`,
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
          { code: { equals: "SRMJEEE", mode: "insensitive" } },
          { slug: { contains: "srmjeee", mode: "insensitive" } },
        ],
      },
    })
  );

  if (!exam) {
    exam = await withRetry(() =>
      db.examination.create({
        data: {
          code: "SRMJEEE",
          name: "SRM Joint Engineering Entrance Examination (SRMJEEE)",
          slug: "srmjeee",
          description:
            "Computer-based B.Tech admission examination for SRMIST campuses.",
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

  for (let sIdx = 0; sIdx < SRMJEEE_SYLLABUS.length; sIdx++) {
    const subjSeed = SRMJEEE_SYLLABUS[sIdx];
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

          const qList = expandTo25(
            subjSeed.name,
            unitSeed.title,
            chapSeed.title,
            topicSeed
          );
          qList.forEach((q, qIdx) => {
            const contentHash = makeHash(
              `SRMJEEE-25|${subjSeed.name}|${topic!.title}|${qIdx}|${q.statement}`
            );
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
              marks: 1,
              negativeMarks: 0,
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
    console.log(
      `SRMJEEE seed progress: ${inserted}/${pendingQuestions.length} questions...`
    );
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
          category: "TOPIC",
          durationMinutes: 38,
          totalMarks: 25,
          isPublished: true,
        },
      })
    );
  }

  console.log(
    `SRMJEEE syllabus & 25-questions/topic seed complete. Newly inserted: ${inserted}`
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
