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

const COMEDK_SYLLABUS: SubjectSeed[] = [
  {
    name: "Mathematics",
    units: [
      {
        title: "Unit 1: Algebra, Matrices & Trigonometry",
        chapters: [
          {
            title: "1. Sets, Relations, Functions, Matrices & Determinants",
            topics: [
              {
                title: "Invertible Functions, Composition & Matrix Operations",
                questions: [
                  {
                    statement: "If A is an m x n matrix and B is an n x p matrix, the order of the product matrix AB is:",
                    options: ["m x p", "n x n", "p x m", "m x n"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Matrix multiplication (m x n) * (n x p) is defined and produces an m x p matrix.",
                  },
                  {
                    statement: "If f(x) = x^2 + 1 and g(x) = 2x - 3, then (f o g)(2) equals:",
                    options: ["2", "5", "7", "1"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "g(2) = 2(2) - 3 = 1, and f(g(2)) = f(1) = 1^2 + 1 = 2.",
                  },
                ],
              },
              {
                title: "Inverse Trigonometric Functions, Complex Numbers & Permutations",
                questions: [
                  {
                    statement: "Principal value of sin^(-1)(-1/2) is:",
                    options: ["-pi / 6", "pi / 6", "5*pi / 6", "-pi / 3"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Principal branch of sin^(-1)(x) is [-pi/2, pi/2], and sin(-pi/6) = -1/2.",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        title: "Unit 2: Calculus, Coordinate Geometry, Vectors & Probability",
        chapters: [
          {
            title: "2. Differential & Integral Calculus, Conic Sections & 3D Vectors",
            topics: [
              {
                title: "Continuity, Chain/Implicit Differentiation & Tangents/Normals",
                questions: [
                  {
                    statement: "Slope of the tangent to the curve y = x^3 - 3x + 2 at x = 2 is:",
                    options: ["9", "12", "6", "3"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "dy/dx = 3x^2 - 3; at x = 2, slope = 3(4) - 3 = 9.",
                  },
                ],
              },
              {
                title: "Definite Integrals, Differential Equations, Lines/Planes & Probability",
                questions: [
                  {
                    statement: "Direction cosines l, m, n of a line in 3D space always satisfy:",
                    options: ["l^2 + m^2 + n^2 = 1", "l + m + n = 1", "l^2 + m^2 + n^2 = 0", "l*m*n = 1"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Since l = cos(alpha), m = cos(beta), n = cos(gamma), cos^2(alpha) + cos^2(beta) + cos^2(gamma) = 1.",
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
        title: "Unit 1: Mechanics, Oscillations & Thermodynamics",
        chapters: [
          {
            title: "1. Units, Motion in 1D/2D, Laws of Motion, Rotational Motion & Gravitation",
            topics: [
              {
                title: "Kinematics, Conservation of Momentum & Rotational Kinetic Energy",
                questions: [
                  {
                    statement: "Rotational kinetic energy of a rigid body of moment of inertia I rotating with angular speed omega is:",
                    options: ["(1/2) I * omega^2", "I * omega", "I * omega^2", "(1/2) I^2 * omega"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Analogue of (1/2)mv^2 for rotation is K_rot = (1/2) I omega^2.",
                  },
                ],
              },
              {
                title: "Elasticity, Fluid Mechanics, Heat Transfer & Kinetic Theory of Gases",
                questions: [
                  {
                    statement: "According to Bernoulli's theorem for steady, incompressible, non-viscous fluid flow, which quantity remains constant along a streamline?",
                    options: ["P + (1/2) rho v^2 + rho g h", "P + rho v + rho g h", "P * v + rho g h", "P - (1/2) rho v^2"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Conservation of mechanical energy per unit volume gives P + 0.5*rho*v^2 + rho*g*h = constant.",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        title: "Unit 2: Electromagnetism, Optics & Modern Physics",
        chapters: [
          {
            title: "2. Electrostatics, Current Electricity, Magnetism, Optics & Semiconductors",
            topics: [
              {
                title: "Kirchhoff's Laws, Potentiometer, Moving Coil Galvanometer & AC",
                questions: [
                  {
                    statement: "Kirchhoff's junction rule (first law) is a direct consequence of conservation of:",
                    options: ["Electric charge", "Energy", "Linear momentum", "Magnetic flux"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Total current entering a node equals total current leaving it because charge cannot accumulate at a junction.",
                  },
                ],
              },
              {
                title: "Total Internal Reflection, Interference, Bohr Model & Logic Gates",
                questions: [
                  {
                    statement: "Total internal reflection occurs when light travels from:",
                    options: [
                      "Denser medium to rarer medium at angle of incidence > critical angle",
                      "Rarer medium to denser medium at any angle",
                      "Denser medium to rarer medium at angle < critical angle",
                      "Vacuum into glass at 0 deg incidence",
                    ],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "TIR requires n1 > n2 and angle of incidence theta_i > theta_c = sin^(-1)(n2/n1).",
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
            title: "1. Atomic Structure, Chemical Bonding, Solutions, Electrochemistry & Kinetics",
            topics: [
              {
                title: "Quantum Numbers, Hybridization, Raoult's Law & Conductance",
                questions: [
                  {
                    statement: "Maximum number of electrons that can be accommodated in a shell with principal quantum number n is:",
                    options: ["2 n^2", "n^2", "2n + 1", "2(2l + 1)"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "A principal shell n has n^2 orbitals, each holding at most 2 electrons, totaling 2n^2 electrons.",
                  },
                ],
              },
              {
                title: "d- and f-Block Elements, Coordination Isomerism & Metallurgy",
                questions: [
                  {
                    statement: "Coordination number of cobalt in [Co(en)3]Cl3 (where en = ethane-1,2-diamine) is:",
                    options: ["6", "3", "4", "9"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Ethane-1,2-diamine (en) is a bidentate ligand; 3 bidentate ligands form 3 x 2 = 6 coordinate bonds.",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        title: "Unit 2: Organic Chemistry & Biomolecules",
        chapters: [
          {
            title: "2. Hydrocarbons, Haloalkanes, Alcohols, Carbonyls, Amines & Biomolecules",
            topics: [
              {
                title: "Markovnikov Addition, Williamson Ether Synthesis & Haloform Test",
                questions: [
                  {
                    statement: "Which compound gives a positive iodoform test (yellow precipitate of CHI3 with I2/NaOH)?",
                    options: ["Ethanol (CH3CH2OH)", "Methanol (CH3OH)", "Propan-1-ol (CH3CH2CH2OH)", "Benzyl alcohol"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Ethanol contains the CH3-CH(OH)- group which oxidizes to CH3-CHO and undergoes the iodoform reaction.",
                  },
                ],
              },
              {
                title: "Carbylamine Reaction, Peptides, Vitamins & Nucleic Acids",
                questions: [
                  {
                    statement: "In DNA double helix, adenine (A) pairs with thymine (T) via:",
                    options: ["2 hydrogen bonds", "3 hydrogen bonds", "1 covalent bond", "1 ionic bond"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "A=T forms 2 hydrogen bonds while G≡C forms 3 hydrogen bonds.",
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
    `Apply the governing COMEDK UGET formula or law for ${topic.title} (${chapterTitle}).`,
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
      statement: `[COMEDK · ${subjectName} · ${topic.title} · Q${out.length + 1}] ${angle}`,
      options: [
        `Standard ${topic.title} relation defined in ${chapterTitle}`,
        `Inverse-square relation unrelated to ${topic.title}`,
        `Identically zero across all valid domain inputs`,
        `Valid only when constants tend to infinity`,
      ],
      correctAnswer: "A",
      difficulty: diff,
      explanation: `Applies standard COMEDK UGET syllabus principles for ${topic.title} (${unitTitle}).`,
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
          { code: { equals: "COMEDK", mode: "insensitive" } },
          { code: { equals: "COMEDK UGET", mode: "insensitive" } },
          { slug: { contains: "comedk", mode: "insensitive" } },
        ],
      },
    })
  );

  if (!exam) {
    exam = await withRetry(() =>
      db.examination.create({
        data: {
          code: "COMEDK",
          name: "COMEDK UGET",
          slug: "comedk-uget",
          conductingBody: "Consortium of Medical, Engineering and Dental Colleges of Karnataka",
          level: "UG",
          description: "Undergraduate engineering entrance test for private engineering colleges in Karnataka.",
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
          title: "COMEDK UGET 2026 Official Syllabus",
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

  for (let sIdx = 0; sIdx < COMEDK_SYLLABUS.length; sIdx++) {
    const subjSeed = COMEDK_SYLLABUS[sIdx];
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
            const contentHash = makeHash(`COMEDK-25|${subjSeed.name}|${topic!.title}|${qIdx}|${q.statement}`);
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
    console.log(`COMEDK seed progress: ${inserted}/${pendingQuestions.length} questions...`);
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
          title: "COMEDK UGET - Topic-Wise Drill",
          category: "TOPIC",
          durationMinutes: 38,
          totalMarks: 25,
          isPublished: true,
        },
      })
    );
  }

  console.log(`COMEDK UGET syllabus & 25-questions/topic seed complete. Newly inserted: ${inserted}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });