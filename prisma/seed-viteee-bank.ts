import "dotenv/config";
import crypto from "crypto";
import { db } from "../src/lib/db";

type ExtraQ = {
  topicTitle: string;
  statement: string;
  options: [string, string, string, string];
  correctAnswer: "A" | "B" | "C" | "D";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  explanation: string;
};

const EXTRA_TOPIC_QUESTIONS: ExtraQ[] = [
  // ================= PHYSICS =================
  // 1. Units and Measurements
  {
    topicTitle: "Units and Measurements",
    statement: "The dimensional formula of coefficient of viscosity eta is:",
    options: ["[M L^-1 T^-1]", "[M L T^-2]", "[M L^-2 T^-1]", "[M L^-1 T^-2]"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "From F = 6*pi*eta*r*v, [eta] = [M L T^-2] / ([L][L T^-1]) = [M L^-1 T^-1].",
  },
  {
    topicTitle: "Units and Measurements",
    statement: "Which of the following pairs of physical quantities have identical dimensions?",
    options: ["Work and Torque", "Force and Power", "Impulse and Pressure", "Momentum and Energy"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "Both work (F*d) and torque (r x F) have dimensional formula [M L^2 T^-2].",
  },
  {
    topicTitle: "Units and Measurements",
    statement: "The dimensional formula of gravitational constant G is:",
    options: ["[M^-1 L^3 T^-2]", "[M L^3 T^-2]", "[M^-1 L^2 T^-2]", "[M L^2 T^-1]"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "G = F*r^2 / (m1*m2) gives [M L T^-2][L^2][M^-2] = [M^-1 L^3 T^-2].",
  },
  {
    topicTitle: "Units and Measurements",
    statement: "In the relation P = (a - t^2) / (b * x), where P is pressure, x is distance, and t is time, the dimensions of a/b are:",
    options: ["[M T^-2]", "[M L^2 T^-2]", "[M L^-1 T^-2]", "[L T^-2]"],
    correctAnswer: "A",
    difficulty: "MEDIUM",
    explanation: "[a] = [T^2] and [b] = [T^2]/([P][L]) = [M^-1 T^4], so [a/b] = [M T^-2].",
  },
  {
    topicTitle: "Units and Measurements",
    statement: "Which of the following is a dimensionless physical quantity?",
    options: ["Refractive index", "Planck's constant", "Permittivity of free space", "Magnetic permeability"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "Refractive index n = c / v is a ratio of speeds and is dimensionless.",
  },
  {
    topicTitle: "Units and Measurements",
    statement: "The dimensional formula [M^0 L^0 T^-1] represents:",
    options: ["Angular velocity", "Angular momentum", "Angular acceleration", "Linear velocity"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "Angular velocity omega = d(theta)/dt has units rad/s and dimensions [T^-1].",
  },
  {
    topicTitle: "Units and Measurements",
    statement: "One light-year is a unit of:",
    options: ["Distance", "Time", "Speed", "Luminous intensity"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "One light-year is the distance traveled by light in vacuum in one Julian year (~9.46 x 10^15 m).",
  },
  {
    topicTitle: "Units and Measurements",
    statement: "The dimensional formula of surface tension is:",
    options: ["[M T^-2]", "[M L T^-2]", "[M L^-1 T^-2]", "[M L^2 T^-2]"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "Surface tension T = Force / Length = [M L T^-2] / [L] = [M T^-2].",
  },
  {
    topicTitle: "Units and Measurements",
    statement: "If energy E, velocity V, and time T are chosen as fundamental quantities, the dimensional formula of surface tension is:",
    options: ["[E V^-2 T^-2]", "[E V^-1 T^-2]", "[E^2 V^-2 T^-1]", "[E V^-2 T^-1]"],
    correctAnswer: "A",
    difficulty: "HARD",
    explanation: "Surface tension = Energy / Area = E / (V*T)^2 = [E V^-2 T^-2].",
  },

  // Significant Figures, Least Count & Error Analysis
  {
    topicTitle: "Significant Figures, Least Count & Error Analysis",
    statement: "The number of significant figures in 0.0045020 is:",
    options: ["5", "4", "7", "8"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "Leading zeros are not significant; all non-zero digits and trailing zeros after a decimal point are significant (4, 5, 0, 2, 0 -> 5).",
  },
  {
    topicTitle: "Significant Figures, Least Count & Error Analysis",
    statement: "A physical quantity X = (a^2 * b^3) / (c * sqrt(d)). If percentage errors in a, b, c, d are 1%, 2%, 3%, and 4% respectively, the maximum percentage error in X is:",
    options: ["13%", "10%", "11%", "15%"],
    correctAnswer: "A",
    difficulty: "MEDIUM",
    explanation: "% error = 2(1%) + 3(2%) + 1(3%) + (1/2)(4%) = 2 + 6 + 3 + 2 = 13%.",
  },
  {
    topicTitle: "Significant Figures, Least Count & Error Analysis",
    statement: "In a vernier calipers, N divisions of the vernier scale coincide with (N - 1) divisions of the main scale of value s each. Its least count is:",
    options: ["s / N", "(N - 1)s / N", "N * s", "s / (N - 1)"],
    correctAnswer: "A",
    difficulty: "MEDIUM",
    explanation: "LC = 1 MSD - 1 VSD = s - ((N - 1)/N)s = s / N.",
  },
  {
    topicTitle: "Significant Figures, Least Count & Error Analysis",
    statement: "The result of (2.52 x 3.1) rounded off to the appropriate number of significant figures is:",
    options: ["7.8", "7.81", "7.812", "8"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "In multiplication, the result carries the least number of significant figures among factors (3.1 has 2 sig figs -> 7.8).",
  },
  {
    topicTitle: "Significant Figures, Least Count & Error Analysis",
    statement: "Two resistors R1 = (100 +- 3) ohm and R2 = (200 +- 4) ohm are connected in series. Their equivalent resistance is:",
    options: ["(300 +- 7) ohm", "(300 +- 1) ohm", "(300 +- 5) ohm", "(100 +- 7) ohm"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "In addition, absolute errors add: R_eq = (100 + 200) +- (3 + 4) = (300 +- 7) ohm.",
  },
  {
    topicTitle: "Significant Figures, Least Count & Error Analysis",
    statement: "A screw gauge has a pitch of 0.5 mm and 50 divisions on its circular scale. Its least count is:",
    options: ["0.01 mm", "0.1 mm", "0.001 mm", "0.05 mm"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "Least count = Pitch / Number of circular scale divisions = 0.5 / 50 = 0.01 mm.",
  },
  {
    topicTitle: "Significant Figures, Least Count & Error Analysis",
    statement: "Random errors in experimental measurements can be minimized by:",
    options: ["Taking a large number of observations and computing their mean", "Using a zero-error correction only", "Changing the unit system", "Rounding off early"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "Averaging N independent readings reduces random error by a factor of 1/sqrt(N).",
  },
  {
    topicTitle: "Significant Figures, Least Count & Error Analysis",
    statement: "If the percentage error in kinetic energy of a body of fixed mass is 4%, the percentage error in its linear momentum is:",
    options: ["2%", "4%", "8%", "1%"],
    correctAnswer: "A",
    difficulty: "MEDIUM",
    explanation: "p = sqrt(2mK), so dp/p = (1/2)(dK/K) = 0.5 * 4% = 2%.",
  },
  {
    topicTitle: "Significant Figures, Least Count & Error Analysis",
    statement: "When zero of the circular scale of a screw gauge lies below the reference line on the main scale when jaws touch, the zero error is:",
    options: ["Positive", "Negative", "Zero", "Infinite"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "When the zero mark lags below the baseline, the instrument already shows a positive reading.",
  },

  // 2. Kinematics and Newtonian Dynamics
  {
    topicTitle: "Kinematics and Newtonian Dynamics",
    statement: "The area under a velocity-time graph between t1 and t2 represents:",
    options: ["Displacement", "Acceleration", "Average speed only", "Jerk"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "Integral of v(t) dt equals net displacement.",
  },
  {
    topicTitle: "Kinematics and Newtonian Dynamics",
    statement: "A particle moves in a circle of radius R with constant speed v. The magnitude of its centripetal acceleration is:",
    options: ["v^2 / R", "v / R", "v * R", "v^2 * R"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "Uniform circular motion has radially inward acceleration a_c = v^2 / R.",
  },
  {
    topicTitle: "Kinematics and Newtonian Dynamics",
    statement: "For a projectile launched at angle theta, the ratio of maximum height H to horizontal range R is:",
    options: ["(1/4) tan theta", "(1/2) tan theta", "tan theta", "4 tan theta"],
    correctAnswer: "A",
    difficulty: "MEDIUM",
    explanation: "H = u^2 sin^2(theta)/(2g) and R = u^2 sin(2*theta)/g, so H/R = tan(theta)/4.",
  },
  {
    topicTitle: "Kinematics and Newtonian Dynamics",
    statement: "A ball is thrown vertically upward with speed 20 m/s (g = 10 m/s^2). Total time of flight is:",
    options: ["4 s", "2 s", "1 s", "8 s"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "T = 2u / g = (2 * 20) / 10 = 4 s.",
  },
  {
    topicTitle: "Kinematics and Newtonian Dynamics",
    statement: "Two projectiles fired with the same speed at complementary angles theta and (90 deg - theta) have horizontal ranges in the ratio:",
    options: ["1 : 1", "1 : 2", "tan theta : 1", "1 : sin theta"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "sin(2*(90 - theta)) = sin(180 - 2*theta) = sin(2*theta), giving equal ranges.",
  },
  {
    topicTitle: "Kinematics and Newtonian Dynamics",
    statement: "At the highest point of an oblique projectile's trajectory, the angle between velocity and acceleration vectors is:",
    options: ["90 deg", "0 deg", "180 deg", "45 deg"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "At the peak, velocity is purely horizontal while gravity acts vertically downward (90 deg).",
  },
  {
    topicTitle: "Kinematics and Newtonian Dynamics",
    statement: "A car travels the first half of a distance at speed v1 and the second half at speed v2. Its average speed is:",
    options: ["2*v1*v2 / (v1 + v2)", "(v1 + v2) / 2", "sqrt(v1*v2)", "(v1 + v2) / (2*v1*v2)"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "Harmonic mean of speeds gives v_avg = 2*v1*v2 / (v1 + v2).",
  },
  {
    topicTitle: "Kinematics and Newtonian Dynamics",
    statement: "Newton's first law of motion defines:",
    options: ["Inertia and force qualitatively", "Conservation of angular momentum", "Action-reaction pairs", "Gravitation"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "The law of inertia establishes that an external net force is needed to change velocity.",
  },
  {
    topicTitle: "Kinematics and Newtonian Dynamics",
    statement: "If the displacement of a particle varies as x = 3t^2 + 2t + 5 (in meters), its instantaneous acceleration at t = 2 s is:",
    options: ["6 m/s^2", "14 m/s^2", "12 m/s^2", "3 m/s^2"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "v = dx/dt = 6t + 2; a = dv/dt = 6 m/s^2 (constant).",
  },

  // Friction, Inclined Planes & Connected Bodies
  {
    topicTitle: "Friction, Inclined Planes & Connected Bodies",
    statement: "Two masses m1 and m2 (m1 > m2) are connected by a light inextensible string over a smooth frictionless pulley. The acceleration of the system is:",
    options: ["((m1 - m2) / (m1 + m2)) g", "((m1 + m2) / (m1 - m2)) g", "(m1 / m2) g", "(m2 / m1) g"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "Net driving force is (m1 - m2)g on total mass (m1 + m2).",
  },
  {
    topicTitle: "Friction, Inclined Planes & Connected Bodies",
    statement: "A person standing in a lift accelerating upward with acceleration a feels an apparent weight equal to:",
    options: ["m(g + a)", "m(g - a)", "mg", "ma"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "Normal reaction N - mg = ma => N = m(g + a).",
  },
  {
    topicTitle: "Friction, Inclined Planes & Connected Bodies",
    statement: "If the cable of a lift snaps and it falls freely under gravity, the apparent weight of a body inside is:",
    options: ["Zero", "mg", "2mg", "mg / 2"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "During free fall, a = g downward, so N = m(g - g) = 0.",
  },
  {
    topicTitle: "Friction, Inclined Planes & Connected Bodies",
    statement: "Limiting static friction between two dry surfaces is independent of:",
    options: ["Apparent area of contact", "Normal reaction", "Nature of surfaces", "Roughness of surfaces"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "f_max = mu_s * N depends on mu_s and normal reaction N, not macroscopic contact area.",
  },
  {
    topicTitle: "Friction, Inclined Planes & Connected Bodies",
    statement: "The angle of friction lambda and coefficient of static friction mu_s are related by:",
    options: ["mu_s = tan(lambda)", "mu_s = sin(lambda)", "mu_s = cos(lambda)", "mu_s = cot(lambda)"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "tan(lambda) = f_max / N = mu_s.",
  },
  {
    topicTitle: "Friction, Inclined Planes & Connected Bodies",
    statement: "On a banked frictionless road of radius R banked at angle theta, the optimum speed v requiring zero friction is:",
    options: ["sqrt(R * g * tan theta)", "sqrt(R * g * sin theta)", "sqrt(R * g / tan theta)", "R * g * tan theta"],
    correctAnswer: "A",
    difficulty: "MEDIUM",
    explanation: "N sin(theta) = mv^2/R and N cos(theta) = mg => tan(theta) = v^2/(Rg).",
  },
  {
    topicTitle: "Friction, Inclined Planes & Connected Bodies",
    statement: "A 5 kg block on a horizontal table (mu_k = 0.2, g = 10 m/s^2) is pulled by a horizontal force of 20 N. Its acceleration is:",
    options: ["2 m/s^2", "4 m/s^2", "1 m/s^2", "3 m/s^2"],
    correctAnswer: "A",
    difficulty: "MEDIUM",
    explanation: "Kinetic friction f_k = 0.2 * 5 * 10 = 10 N; net force = 20 - 10 = 10 N; a = 10 / 5 = 2 m/s^2.",
  },
  {
    topicTitle: "Friction, Inclined Planes & Connected Bodies",
    statement: "Pseudo force acting on a mass m observed from a non-inertial frame moving with acceleration a_0 is:",
    options: ["-m * a_0", "+m * a_0", "m * g", "Zero"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "Fictitious/pseudo force acts opposite to the frame's acceleration: F_pseudo = -m * a_0.",
  },
  {
    topicTitle: "Friction, Inclined Planes & Connected Bodies",
    statement: "Which type of friction generally has the smallest magnitude for the same normal load?",
    options: ["Rolling friction", "Kinetic sliding friction", "Limiting static friction", "Dry adhesive friction"],
    correctAnswer: "A",
    difficulty: "EASY",
    explanation: "Rolling friction is substantially smaller than sliding or limiting static friction.",
  },
];

function makeHash(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

async function main() {
  const exam = await db.examination.findFirst({
    where: {
      OR: [
        { code: { equals: "VITEEE", mode: "insensitive" } },
        { slug: { contains: "viteee", mode: "insensitive" } },
      ],
    },
  });

  if (!exam) {
    throw new Error("VITEEE examination not found.");
  }

  const topics = await db.topic.findMany({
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
    },
  });

  const topicMap = new Map<string, (typeof topics)[number]>();
  for (const t of topics) {
    topicMap.set(t.title.toLowerCase().trim(), t);
  }

  let created = 0;
  for (const item of EXTRA_TOPIC_QUESTIONS) {
    const topic = topicMap.get(item.topicTitle.toLowerCase().trim());
    if (!topic) {
      console.warn(`Topic not found: ${item.topicTitle}`);
      continue;
    }

    const subject = topic.chapter.unit.subject;
    const contentHash = makeHash(`VITEEE|${subject.name}|${topic.title}|${item.statement}`);
    const exists = await db.question.findUnique({ where: { contentHash } });
    if (exists) continue;

    await db.question.create({
      data: {
        examinationId: exam.id,
        subjectId: subject.id,
        chapterId: topic.chapterId,
        topicId: topic.id,
        statement: item.statement,
        type: "MCQ",
        difficulty: item.difficulty,
        correctAnswer: item.correctAnswer,
        explanation: item.explanation,
        source: "MANUAL",
        marks: 1,
        negativeMarks: 0,
        reviewStatus: "APPROVED",
        contentHash,
        options: {
          create: item.options.map((text, idx) => ({
            label: ["A", "B", "C", "D"][idx],
            text,
            position: idx + 1,
          })),
        },
      },
    });
    created += 1;
  }

  console.log(`Added ${created} extra VITEEE topic questions.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });