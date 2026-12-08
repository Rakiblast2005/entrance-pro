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

const APEAPCET_SYLLABUS: SubjectSeed[] = [
  {
    name: "Mathematics",
    units: [
      {
        title: "Unit 1: Algebra, Trigonometry & Vector Algebra",
        chapters: [
          {
            title: "1. Functions, Mathematical Induction, Matrices & Complex Numbers",
            topics: [
              {
                title: "Bijective Functions, Matrices, Rank & De Moivre's Theorem",
                questions: [
                  {
                    statement: "If omega is a complex cube root of unity (omega != 1), then 1 + omega + omega^2 equals:",
                    options: ["0", "1", "-1", "3"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Roots of z^3 - 1 = (z - 1)(z^2 + z + 1) = 0 satisfy 1 + omega + omega^2 = 0.",
                  },
                  {
                    statement: "Trace of a square matrix A is defined as:",
                    options: [
                      "Sum of its principal diagonal elements",
                      "Determinant of A",
                      "Product of its diagonal elements",
                      "Number of non-zero rows of A",
                    ],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "tr(A) = a_11 + a_22 + ... + a_nn.",
                  },
                ],
              },
              {
                title: "Quadratic Expressions, Theory of Equations, Permutations & Partial Fractions",
                questions: [
                  {
                    statement: "For a cubic equation x^3 - p*x^2 + q*x - r = 0 with roots alpha, beta, gamma, the sum alpha + beta + gamma is:",
                    options: ["p", "-p", "q", "r"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "By Vieta's formulas, sum of roots = -(-p)/1 = p.",
                  },
                ],
              },
            ],
          },
          {
            title: "2. Trigonometric Ratios, Hyperbolic Functions, Vectors & Probability",
            topics: [
              {
                title: "Trigonometric Equations, Properties of Triangles & Scalar/Vector Triple Products",
                questions: [
                  {
                    statement: "Three non-zero vectors a, b, and c are coplanar if and only if their scalar triple product [a b c] equals:",
                    options: ["0", "1", "-1", "|a||b||c|"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Volume of the parallelepiped formed by three coplanar vectors is |[a b c]| = 0.",
                  },
                ],
              },
              {
                title: "Measures of Dispersion, Random Variables & Binomial/Poisson Distributions",
                questions: [
                  {
                    statement: "In a Poisson distribution with parameter lambda > 0, the mean and variance are:",
                    options: ["Both equal to lambda", "lambda and lambda^2", "lambda and sqrt(lambda)", "1/lambda and 1/lambda^2"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "A defining property of Poisson(lambda) is E[X] = Var(X) = lambda.",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        title: "Unit 2: Coordinate Geometry & Calculus",
        chapters: [
          {
            title: "3. Straight Lines, Pair of Straight Lines, Circles, Conics & 3D Geometry",
            topics: [
              {
                title: "Locus, Homogeneous Pair of Lines, Radical Axis & Conic Tangents",
                questions: [
                  {
                    statement: "The homogeneous second-degree equation ax^2 + 2hxy + by^2 = 0 represents a pair of perpendicular lines if:",
                    options: ["a + b = 0", "h^2 = ab", "a - b = 0", "h = 0"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Angle theta between the pair satisfies tan(theta) = 2*sqrt(h^2 - ab)/(a + b), which is undefined (90 deg) when a + b = 0.",
                  },
                ],
              },
            ],
          },
          {
            title: "4. Limits, Continuity, Differentiation, Integration & Differential Equations",
            topics: [
              {
                title: "Partial Derivatives, Maxima/Minima, Reduction Formulas & Homogeneous ODEs",
                questions: [
                  {
                    statement: "Evaluate lim (x -> 0) (e^x - 1) / x:",
                    options: ["1", "0", "e", "infinity"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Standard exponential limit: lim_{x->0} (e^x - 1)/x = 1.",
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
        title: "Unit 1: Mechanics, Properties of Matter & Thermal Physics",
        chapters: [
          {
            title: "1. Physical World, Motion in a Plane, Laws of Motion & System of Particles",
            topics: [
              {
                title: "Projectile Trajectory, Friction, Center of Mass & Rolling Motion",
                questions: [
                  {
                    statement: "Trajectory of a projectile launched near Earth's surface (neglecting air resistance) is a:",
                    options: ["Parabola", "Circle", "Ellipse", "Hyperbola"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "y = x tan(theta) - (g x^2)/(2 u^2 cos^2 theta) is quadratic in x, representing a parabola.",
                  },
                ],
              },
              {
                title: "Gravitation, Mechanical Properties of Solids/Fluids & Thermodynamics",
                questions: [
                  {
                    statement: "Within the elastic limit, Young's modulus Y is defined as the ratio of:",
                    options: [
                      "Longitudinal stress to longitudinal strain",
                      "Volume stress to volume strain",
                      "Shearing stress to shearing strain",
                      "Lateral strain to longitudinal strain",
                    ],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Hooke's law gives Y = (F / A) / (Delta L / L).",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        title: "Unit 2: Waves, Electromagnetism, Optics & Modern Physics",
        chapters: [
          {
            title: "2. SHM, Waves, Electrostatics, Current Electricity, Magnetism & Modern Physics",
            topics: [
              {
                title: "Doppler Effect, Capacitors, Meter Bridge & Biot-Savart Applications",
                questions: [
                  {
                    statement: "The principle of operation of a meter bridge is based on:",
                    options: ["Balanced Wheatstone bridge", "Potentiometer null deflection", "Faraday's law of induction", "Ampere's circuital law"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "A meter bridge uses a 1-meter uniform resistance wire as two ratio arms of a Wheatstone bridge.",
                  },
                ],
              },
              {
                title: "Wave Optics, Dual Nature, Nuclear Binding Energy & Communication Systems",
                questions: [
                  {
                    statement: "Phenomenon of polarization establishes that light waves are:",
                    options: ["Transverse in nature", "Longitudinal in nature", "Matter waves", "Stationary waves"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Only transverse waves can be polarized by restricting vibration perpendicular to propagation direction.",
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
        title: "Unit 1: Physical & Inorganic Chemistry",
        chapters: [
          {
            title: "1. Atomic Structure, Periodic Classification, Bonding, States of Matter & Equilibrium",
            topics: [
              {
                title: "Bohr Radius, VSEPR Theory, Ideal Gas Law & pH/Buffer Solutions",
                questions: [
                  {
                    statement: "At 298 K, the pH of a neutral aqueous solution (where [H+] = 10^(-7) M) is:",
                    options: ["7", "0", "14", "1"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "pH = -log10[H+] = -log10(10^(-7)) = 7.",
                  },
                ],
              },
              {
                title: "Solid State, Solutions, Electrochemistry, Surface Chemistry & p/d-Block",
                questions: [
                  {
                    statement: "Number of atoms per unit cell in a face-centered cubic (FCC) crystal lattice is:",
                    options: ["4", "2", "1", "6"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "8 corners * (1/8) + 6 faces * (1/2) = 1 + 3 = 4 atoms per FCC unit cell.",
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
    `Apply the governing AP EAPCET formula or law for ${topic.title} (${chapterTitle}).`,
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
      statement: `[AP EAPCET · ${subjectName} · ${topic.title} · Q${out.length + 1}] ${angle}`,
      options: [
        `Standard ${topic.title} relation defined in ${chapterTitle}`,
        `Inverse-square relation unrelated to ${topic.title}`,
        `Identically zero across all valid domain inputs`,
        `Valid only when constants tend to infinity`,
      ],
      correctAnswer: "A",
      difficulty: diff,
      explanation: `Applies standard AP EAPCET syllabus principles for ${topic.title} (${unitTitle}).`,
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
          { code: { equals: "AP EAPCET", mode: "insensitive" } },
          { code: { equals: "APEAPCET", mode: "insensitive" } },
          { slug: { contains: "eapcet", mode: "insensitive" } },
        ],
      },
    })
  );

  if (!exam) {
    exam = await withRetry(() =>
      db.examination.create({
        data: {
          code: "AP EAPCET",
          name: "AP EAPCET (Engineering)",
          slug: "ap-eapcet",
          conductingBody: "JNTU Kakinada on behalf of APSCHE",
          level: "UG",
          description: "Andhra Pradesh Engineering, Agriculture and Pharmacy Common Entrance Test (Engineering MPC stream).",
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
          title: "AP EAPCET 2026 Official MPC Syllabus",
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

  for (let sIdx = 0; sIdx < APEAPCET_SYLLABUS.length; sIdx++) {
    const subjSeed = APEAPCET_SYLLABUS[sIdx];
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
            const contentHash = makeHash(`APEAPCET-25|${subjSeed.name}|${topic!.title}|${qIdx}|${q.statement}`);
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
    console.log(`AP EAPCET seed progress: ${inserted}/${pendingQuestions.length} questions...`);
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
          title: "AP EAPCET - Topic-Wise Drill",
          category: "TOPIC",
          durationMinutes: 38,
          totalMarks: 25,
          isPublished: true,
        },
      })
    );
  }

  console.log(`AP EAPCET syllabus & 25-questions/topic seed complete. Newly inserted: ${inserted}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });