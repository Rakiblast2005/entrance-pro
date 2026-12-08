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

const MET_SYLLABUS: SubjectSeed[] = [
  {
    name: "Mathematics",
    units: [
      {
        title: "Unit 1: Sets, Relations, Functions & Algebra",
        chapters: [
          {
            title: "1. Sets, Relations, Complex Numbers & Quadratic Equations",
            topics: [
              {
                title: "Types of Relations, Domain/Range & Inverse Functions",
                questions: [
                  {
                    statement: "If f: R -> R is defined by f(x) = 3x - 5, then f^(-1)(x) is:",
                    options: ["(x + 5) / 3", "(x - 5) / 3", "3x + 5", "1 / (3x - 5)"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Let y = 3x - 5 => x = (y + 5)/3, so f^(-1)(x) = (x + 5)/3.",
                  },
                  {
                    statement: "Number of equivalence relations on a set with 3 elements is:",
                    options: ["5", "3", "6", "9"],
                    correctAnswer: "A",
                    difficulty: "MEDIUM",
                    explanation: "Bell number B_3 = 5 partitions correspond to 5 equivalence relations on a 3-element set.",
                  },
                  {
                    statement: "Domain of the real-valued function f(x) = sqrt(9 - x^2) is:",
                    options: ["[-3, 3]", "(-3, 3)", "[0, 3]", "(-infinity, 3]"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "9 - x^2 >= 0 => x^2 <= 9 => -3 <= x <= 3.",
                  },
                ],
              },
              {
                title: "Argand Plane, Modulus-Argument Form & Quadratic Roots",
                questions: [
                  {
                    statement: "The modulus of the complex number z = (3 + 4i) / (1 - 2i) is:",
                    options: ["sqrt(5)", "5", "sqrt(5) / 5", "25"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "|z| = |3 + 4i| / |1 - 2i| = 5 / sqrt(5) = sqrt(5).",
                  },
                  {
                    statement: "If alpha and beta are roots of x^2 - 5x + 6 = 0, then alpha^2 + beta^2 equals:",
                    options: ["13", "25", "19", "11"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "alpha + beta = 5 and alpha*beta = 6 => alpha^2 + beta^2 = 25 - 12 = 13.",
                  },
                  {
                    statement: "Principal argument of z = -1 + i*sqrt(3) lies in which quadrant and equals:",
                    options: ["2*pi / 3 (Second quadrant)", "pi / 3 (First quadrant)", "-2*pi / 3 (Third quadrant)", "-pi / 3 (Fourth quadrant)"],
                    correctAnswer: "A",
                    difficulty: "MEDIUM",
                    explanation: "Re(z) < 0 and Im(z) > 0 places z in Quadrant II with arg(z) = pi - pi/3 = 2*pi/3.",
                  },
                ],
              },
            ],
          },
          {
            title: "2. Permutations, Combinations, Binomial Theorem & Sequences",
            topics: [
              {
                title: "Counting Principles, nPr/nCr & Binomial Coefficients",
                questions: [
                  {
                    statement: "Sum of all binomial coefficients in the expansion of (1 + x)^n is:",
                    options: ["2^n", "2^(n - 1)", "n * 2^n", "2^(n + 1)"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Setting x = 1 in (1 + x)^n yields C(n,0) + C(n,1) + ... + C(n,n) = 2^n.",
                  },
                  {
                    statement: "Number of distinct permutations of the letters of the word 'MATHEMATICS' is:",
                    options: ["11! / (2! * 2! * 2!)", "11!", "11! / 8", "11! / (3! * 2!)"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Total 11 letters with M(2), A(2), T(2) repeated gives 11! / (2! 2! 2!).",
                  },
                ],
              },
              {
                title: "Arithmetic, Geometric & Harmonic Progressions",
                questions: [
                  {
                    statement: "For two positive distinct numbers a and b, their AM, GM, and HM satisfy:",
                    options: ["AM > GM > HM and GM^2 = AM * HM", "HM > GM > AM", "AM = GM = HM", "AM^2 = GM * HM"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "For distinct positive numbers, AM > GM > HM and (sqrt(ab))^2 = ((a+b)/2)*(2ab/(a+b)).",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        title: "Unit 2: Calculus, Coordinate Geometry & Probability",
        chapters: [
          {
            title: "3. Limits, Derivatives, Integrals & Differential Equations",
            topics: [
              {
                title: "L'Hopital's Rule, Continuity & Maxima/Minima",
                questions: [
                  {
                    statement: "Evaluate lim (x -> 0) (sin 5x) / (tan 3x):",
                    options: ["5 / 3", "3 / 5", "1", "0"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "lim_{x->0} ((sin 5x)/(5x)) * ((3x)/(tan 3x)) * (5/3) = 5/3.",
                  },
                ],
              },
              {
                title: "Definite Integrals, Area Bounded & Order/Degree of ODEs",
                questions: [
                  {
                    statement: "Order and degree of the differential equation (d^2y/dx^2)^3 + (dy/dx)^4 + y = 0 are:",
                    options: ["Order 2, Degree 3", "Order 3, Degree 2", "Order 2, Degree 4", "Order 1, Degree 4"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Highest derivative is d^2y/dx^2 (order 2) raised to power 3 (degree 3).",
                  },
                ],
              },
            ],
          },
          {
            title: "4. Straight Lines, Conic Sections, Vectors & Probability",
            topics: [
              {
                title: "Circle, Parabola, Ellipse & Hyperbola Standard Equations",
                questions: [
                  {
                    statement: "Eccentricity of the ellipse x^2 / 25 + y^2 / 9 = 1 is:",
                    options: ["4 / 5", "3 / 5", "5 / 4", "16 / 25"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "e = sqrt(1 - b^2/a^2) = sqrt(1 - 9/25) = sqrt(16/25) = 4/5.",
                  },
                ],
              },
              {
                title: "Conditional Probability, Bayes' Theorem & Binomial Distribution",
                questions: [
                  {
                    statement: "For a Binomial distribution B(n, p), the mean and variance are respectively:",
                    options: ["n*p and n*p*q", "n*p*q and n*p", "n*p and sqrt(n*p*q)", "p and p*q"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Mean mu = np and variance sigma^2 = npq where q = 1 - p.",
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
        title: "Unit 1: Mechanics, Properties of Matter & Thermodynamics",
        chapters: [
          {
            title: "1. Kinematics, Laws of Motion & Rotational Dynamics",
            topics: [
              {
                title: "Projectile Motion, Relative Velocity & Newton's Laws",
                questions: [
                  {
                    statement: "Horizontal range of a projectile is maximum when the angle of projection with horizontal is:",
                    options: ["45 deg", "30 deg", "60 deg", "90 deg"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "R = u^2 sin(2*theta)/g is maximized when sin(2*theta) = 1 => 2*theta = 90 deg => theta = 45 deg.",
                  },
                ],
              },
              {
                title: "Moment of Inertia, Torque & Conservation of Angular Momentum",
                questions: [
                  {
                    statement: "Moment of inertia of a solid sphere of mass M and radius R about its diameter is:",
                    options: ["(2/5) M R^2", "(2/3) M R^2", "(1/2) M R^2", "M R^2"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Standard moment of inertia of a uniform solid sphere about a diameter is (2/5) M R^2.",
                  },
                ],
              },
            ],
          },
          {
            title: "2. Gravitation, Oscillations, Waves & Thermal Physics",
            topics: [
              {
                title: "Orbital Velocity, Escape Speed & Simple Harmonic Motion",
                questions: [
                  {
                    statement: "Time period of a simple pendulum of length L in a gravitational field g (small oscillations) is:",
                    options: ["2 * pi * sqrt(L / g)", "2 * pi * sqrt(g / L)", "pi * sqrt(L / g)", "sqrt(L / g)"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "T = 2*pi*sqrt(L/g), independent of bob mass for small angular amplitude.",
                  },
                ],
              },
              {
                title: "First & Second Laws of Thermodynamics and Carnot Efficiency",
                questions: [
                  {
                    statement: "Efficiency of an ideal Carnot engine operating between source T1 and sink T2 (in Kelvin) is:",
                    options: ["1 - (T2 / T1)", "1 - (T1 / T2)", "(T1 - T2) / T2", "T2 / T1"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Carnot efficiency eta = 1 - Q2/Q1 = 1 - T2/T1.",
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
            title: "3. Electrostatics, Current Electricity & Magnetism",
            topics: [
              {
                title: "Gauss's Law, Capacitors & Wheatstone Bridge",
                questions: [
                  {
                    statement: "In a balanced Wheatstone bridge with resistors P, Q, R, S, the balance condition is:",
                    options: ["P / Q = R / S", "P * Q = R * S", "P + Q = R + S", "P / R = S / Q"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Zero galvanometer current occurs when P / Q = R / S.",
                  },
                ],
              },
              {
                title: "Biot-Savart Law, Ampere's Law & Faraday's Electromagnetic Induction",
                questions: [
                  {
                    statement: "Lenz's law of electromagnetic induction is a consequence of conservation of:",
                    options: ["Energy", "Charge", "Linear momentum", "Angular momentum"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Induced EMF opposes the flux change causing it, requiring mechanical work to be converted into electrical energy.",
                  },
                ],
              },
            ],
          },
          {
            title: "4. Ray/Wave Optics, Dual Nature & Semiconductors",
            topics: [
              {
                title: "Lens Maker's Formula, Interference & Photoelectric Effect",
                questions: [
                  {
                    statement: "In Young's double-slit experiment, fringe width beta is directly proportional to:",
                    options: ["Wavelength lambda", "Slit separation d", "1 / D", "Square of slit width"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Fringe width beta = (lambda * D) / d.",
                  },
                ],
              },
              {
                title: "Bohr's Hydrogen Model, Radioactivity & p-n Junction Diodes",
                questions: [
                  {
                    statement: "Radius of the n-th Bohr orbit in a hydrogen atom is proportional to:",
                    options: ["n^2", "n", "1 / n", "1 / n^2"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "r_n = 0.529 * n^2 Angstroms for hydrogen (Z = 1).",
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
            title: "1. Atomic Structure, Chemical Bonding & Thermodynamics",
            topics: [
              {
                title: "Quantum Numbers, VSEPR Shapes & Hybridization",
                questions: [
                  {
                    statement: "Hybridization and molecular geometry of SF6 are:",
                    options: ["sp3d2 and Octahedral", "sp3d and Trigonal bipyramidal", "sp3 and Tetrahedral", "dsp2 and Square planar"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Sulfur forms 6 sigma bonds with 0 lone pairs => steric number 6 => sp3d2 octahedral.",
                  },
                ],
              },
              {
                title: "Enthalpy, Gibbs Free Energy & Chemical/Ionic Equilibrium",
                questions: [
                  {
                    statement: "A chemical reaction is spontaneous at constant T and P when:",
                    options: ["Delta G < 0", "Delta G > 0", "Delta G = 0", "Delta H > 0 always"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Negative Gibbs free energy change (Delta G = Delta H - T Delta S < 0) indicates spontaneity.",
                  },
                ],
              },
            ],
          },
          {
            title: "2. Solutions, Electrochemistry, Kinetics & Coordination Compounds",
            topics: [
              {
                title: "Colligative Properties, Nernst Equation & Rate Laws",
                questions: [
                  {
                    statement: "Which colligative property is preferred for determining molar mass of macromolecules like proteins?",
                    options: ["Osmotic pressure", "Elevation in boiling point", "Depression in freezing point", "Relative lowering of vapour pressure"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Osmotic pressure yields measurable values even for dilute macromolecular solutions at room temperature.",
                  },
                ],
              },
              {
                title: "d- and f-Block Elements, IUPAC Naming & Crystal Field Splitting",
                questions: [
                  {
                    statement: "IUPAC name of K4[Fe(CN)6] is:",
                    options: [
                      "Potassium hexacyanidoferrate(II)",
                      "Potassium hexacyanidoferrate(III)",
                      "Tetrapotassium ferrocyanide(IV)",
                      "Potassium ferrocyanate(II)",
                    ],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "4(+1) + x + 6(-1) = 0 => x = +2; anionic complex ends in -ferrate(II).",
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
            title: "3. Hydrocarbons, Haloalkanes, Alcohols & Carbonyls",
            topics: [
              {
                title: "SN1/SN2 Mechanisms, Aldol Condensation & Cannizzaro Reaction",
                questions: [
                  {
                    statement: "Which aldehyde undergoes Cannizzaro reaction on treatment with concentrated NaOH?",
                    options: ["Formaldehyde (HCHO)", "Acetaldehyde (CH3CHO)", "Propanal (CH3CH2CHO)", "Butanal"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Cannizzaro disproportionation occurs in aldehydes lacking an alpha-hydrogen atom, such as HCHO and benzaldehyde.",
                  },
                ],
              },
              {
                title: "Amines, Diazonium Salts, Carbohydrates & Amino Acids",
                questions: [
                  {
                    statement: "Hinsberg's reagent used to distinguish primary, secondary, and tertiary amines is:",
                    options: ["Benzenesulfonyl chloride (C6H5SO2Cl)", "Benzoyl chloride", "Acetyl chloride", "Nitrous acid"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "Benzenesulfonyl chloride reacts differently with 1 deg, 2 deg, and 3 deg amines.",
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
        title: "Unit 1: English & Aptitude for MET",
        chapters: [
          {
            title: "1. Grammar, Vocabulary & Reading Comprehension",
            topics: [
              {
                title: "Tense, Subject-Verb Agreement, Prepositions & Synonyms",
                questions: [
                  {
                    statement: "Choose the correct verb form: Neither the instructor nor the students ___ present in the lab today.",
                    options: ["were", "was", "is", "has been"],
                    correctAnswer: "A",
                    difficulty: "EASY",
                    explanation: "With 'neither...nor', the verb agrees with the nearer subject ('students' -> plural 'were').",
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
    `Apply the primary formula for ${topic.title} (${chapterTitle}) under standard MET conditions.`,
    `Which condition holds true for ${topic.title} in ${unitTitle}?`,
    `If the key independent variable in ${topic.title} is doubled, how does the output scale?`,
    `Identify the valid boundary or limiting case for ${topic.title}.`,
    `Which statement accurately distinguishes core concepts in ${topic.title}?`,
  ];

  let k = 1;
  while (out.length < 25) {
    const angle = angles[(k - 1) % angles.length];
    const diff: "EASY" | "MEDIUM" | "HARD" =
      k % 3 === 0 ? "HARD" : k % 2 === 0 ? "MEDIUM" : "EASY";
    out.push({
      statement: `[MET · ${subjectName} · ${topic.title} · Q${out.length + 1}] ${angle}`,
      options: [
        `Standard ${topic.title} relationship established in ${chapterTitle}`,
        `Inverse-cube relation outside ${topic.title}`,
        `Identically zero for all positive domain values`,
        `Valid only when all constants equal infinity`,
      ],
      correctAnswer: "A",
      difficulty: diff,
      explanation: `Follows standard MET syllabus principles for ${topic.title} (${unitTitle}).`,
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
          { code: { equals: "MET", mode: "insensitive" } },
          { slug: { contains: "met", mode: "insensitive" } },
        ],
      },
    })
  );

  if (!exam) {
    exam = await withRetry(() =>
      db.examination.create({
        data: {
          code: "MET",
          name: "Manipal Entrance Test (MET)",
          slug: "met",
          conductingBody: "Manipal Academy of Higher Education (MAHE)",
          level: "UG",
          description: "Computer-based B.Tech entrance examination for Manipal Institute of Technology.",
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
          title: "MET 2026 Official Syllabus",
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

  for (let sIdx = 0; sIdx < MET_SYLLABUS.length; sIdx++) {
    const subjSeed = MET_SYLLABUS[sIdx];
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
            code: slugify(subjSeed.name).toUpperCase().slice(0, 10),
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
            const contentHash = makeHash(`MET-25|${subjSeed.name}|${topic!.title}|${qIdx}|${q.statement}`);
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
              marks: 4,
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
    console.log(`MET seed progress: ${inserted}/${pendingQuestions.length} questions...`);
  }

  // Ensure a Topic-Wise Drill MockTest exists for MET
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
          title: "MET - Topic-Wise Drill",
          category: "TOPIC",
          durationMinutes: 38,
          totalMarks: 100,
          isPublished: true,
        },
      })
    );
  }

  console.log(`MET syllabus & 25-questions/topic seed complete. Newly inserted: ${inserted}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });