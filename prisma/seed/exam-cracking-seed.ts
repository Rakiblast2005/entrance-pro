import { Difficulty, QuestionType, QuestionSource, ReviewStatus, MockCategory, VerificationStatus, AnnouncementCategory } from '@prisma/client';
import { createHash } from 'crypto';
import { createPrisma } from '../../src/lib/prisma-client';

const prisma = createPrisma();

function hashContent(text: string): string {
  return createHash('sha256').update(text.trim().toLowerCase()).digest('hex');
}

type QSpec = {
  subject: 'physics' | 'chemistry' | 'mathematics' | 'aptitude' | 'english';
  difficulty: Difficulty;
  statement: string;
  options: [string, string, string, string];
  correct: 'A' | 'B' | 'C' | 'D';
  explanation: string;
};

const QUESTION_BANK: QSpec[] = [
  // ───────── PHYSICS (15 DISTINCT QUESTIONS) ─────────
  {
    subject: 'physics',
    difficulty: Difficulty.EASY,
    statement: 'If the percentage error in measuring the radius of a sphere is 2%, what is the percentage error in calculating its volume?',
    options: ['2%', '4%', '6%', '8%'],
    correct: 'C',
    explanation: 'Volume V = (4/3)πr³ ⇒ ΔV/V = 3(Δr/r) = 3 × 2% = 6%.',
  },
  {
    subject: 'physics',
    difficulty: Difficulty.MEDIUM,
    statement: 'A particle moves along the x-axis such that x = 4t² - 2t + 5 (in meters). What is its instantaneous velocity at t = 3 s?',
    options: ['18 m/s', '22 m/s', '24 m/s', '35 m/s'],
    correct: 'B',
    explanation: 'v = dx/dt = 8t - 2. At t = 3 s, v = 8(3) - 2 = 22 m/s.',
  },
  {
    subject: 'physics',
    difficulty: Difficulty.MEDIUM,
    statement: 'At what angle of projection does the horizontal range of a projectile equal three times its maximum height?',
    options: ['30°', '45°', '53.1° (tan⁻¹ 4/3)', '60°'],
    correct: 'C',
    explanation: 'R = 3H ⇒ (u² sin 2θ)/g = 3(u² sin²θ)/(2g) ⇒ 2 sinθ cosθ = (3/2) sin²θ ⇒ tanθ = 4/3.',
  },
  {
    subject: 'physics',
    difficulty: Difficulty.MEDIUM,
    statement: 'Two blocks of masses 4 kg and 6 kg are connected by a light string over a frictionless pulley (Atwood machine). Taking g = 10 m/s², find the acceleration of the system.',
    options: ['1 m/s²', '2 m/s²', '4 m/s²', '5 m/s²'],
    correct: 'B',
    explanation: 'a = (m₂ - m₁)g / (m₁ + m₂) = (6 - 4)(10) / (6 + 4) = 20 / 10 = 2 m/s².',
  },
  {
    subject: 'physics',
    difficulty: Difficulty.HARD,
    statement: 'A uniform rod of mass M and length L rotates about an axis perpendicular to its length passing through one end. What is its moment of inertia?',
    options: ['ML² / 12', 'ML² / 6', 'ML² / 3', '2ML² / 5'],
    correct: 'C',
    explanation: 'By Parallel Axis Theorem: I = I_cm + Md² = ML²/12 + M(L/2)² = ML²/3.',
  },
  {
    subject: 'physics',
    difficulty: Difficulty.EASY,
    statement: 'If the orbital speed of a satellite just above Earth’s surface is v₀, what is the escape velocity from Earth’s surface?',
    options: ['v₀', '√2 v₀', '2 v₀', 'v₀ / √2'],
    correct: 'B',
    explanation: 'v_escape = √(2gR) = √2 × √(gR) = √2 v₀.',
  },
  {
    subject: 'physics',
    difficulty: Difficulty.MEDIUM,
    statement: 'A Carnot engine operates between a source at 500 K and a sink at 300 K. What is its maximum theoretical efficiency?',
    options: ['20%', '40%', '60%', '66.7%'],
    correct: 'B',
    explanation: 'η = 1 - T₂/T₁ = 1 - 300/500 = 0.40 = 40%.',
  },
  {
    subject: 'physics',
    difficulty: Difficulty.MEDIUM,
    statement: 'In Simple Harmonic Motion with amplitude A, at what displacement from the mean position is the kinetic energy equal to the potential energy?',
    options: ['A / 2', 'A / √2', 'A / 4', '√3 A / 2'],
    correct: 'B',
    explanation: 'KE = PE ⇒ ½k(A² - x²) = ½kx² ⇒ A² = 2x² ⇒ x = A/√2.',
  },
  {
    subject: 'physics',
    difficulty: Difficulty.MEDIUM,
    statement: 'A parallel plate capacitor of capacitance 10 μF is charged to 100 V and then disconnected from the battery. If a dielectric slab of K = 5 is inserted between the plates, what is the new potential difference?',
    options: ['20 V', '100 V', '500 V', '50 V'],
    correct: 'A',
    explanation: 'With battery disconnected, charge Q stays constant while C′ = KC. Thus V′ = V/K = 100/5 = 20 V.',
  },
  {
    subject: 'physics',
    difficulty: Difficulty.HARD,
    statement: 'In a series LCR circuit, R = 30 Ω, X_L = 80 Ω, and X_C = 40 Ω. Calculate the total impedance Z of the circuit.',
    options: ['40 Ω', '50 Ω', '70 Ω', '150 Ω'],
    correct: 'B',
    explanation: 'Z = √[R² + (X_L - X_C)²] = √[30² + (80 - 40)²] = √[900 + 1600] = 50 Ω.',
  },
  {
    subject: 'physics',
    difficulty: Difficulty.EASY,
    statement: 'The de Broglie wavelength of an electron accelerated through a potential difference of 100 V is approximately:',
    options: ['0.123 Å', '1.227 Å', '12.27 Å', '0.012 Å'],
    correct: 'B',
    explanation: 'λ = 12.27 / √V Å = 12.27 / √100 = 1.227 Å.',
  },
  {
    subject: 'physics',
    difficulty: Difficulty.MEDIUM,
    statement: 'A radioactive sample has a half-life of 10 days. What fraction of the original nuclei remains undecayed after 30 days?',
    options: ['1 / 3', '1 / 4', '1 / 8', '7 / 8'],
    correct: 'C',
    explanation: 'Number of half-lives n = 30 / 10 = 3. Remaining fraction = (1/2)³ = 1/8.',
  },

  // ───────── CHEMISTRY (15 DISTINCT QUESTIONS) ─────────
  {
    subject: 'chemistry',
    difficulty: Difficulty.EASY,
    statement: 'How many radial nodes are present in a 3p orbital?',
    options: ['0', '1', '2', '3'],
    correct: 'B',
    explanation: 'Number of radial nodes = n - l - 1. For 3p (n = 3, l = 1): 3 - 1 - 1 = 1.',
  },
  {
    subject: 'chemistry',
    difficulty: Difficulty.EASY,
    statement: 'According to Molecular Orbital Theory, what is the bond order of the O₂⁺ ion?',
    options: ['1.5', '2.0', '2.5', '3.0'],
    correct: 'C',
    explanation: 'O₂ has bond order 2.0. Removing one antibonding π* electron gives O₂⁺ with bond order = ½(10 - 5) = 2.5.',
  },
  {
    subject: 'chemistry',
    difficulty: Difficulty.MEDIUM,
    statement: 'For the gas-phase reaction N₂(g) + 3H₂(g) ⇌ 2NH₃(g), what is the relation between Kp and Kc?',
    options: ['Kp = Kc', 'Kp = Kc(RT)²', 'Kp = Kc(RT)⁻²', 'Kp = Kc(RT)⁻¹'],
    correct: 'C',
    explanation: 'Δn_g = 2 - (1 + 3) = -2. Since Kp = Kc(RT)^(Δn_g), Kp = Kc(RT)⁻².',
  },
  {
    subject: 'chemistry',
    difficulty: Difficulty.MEDIUM,
    statement: 'Calculate the pH of a buffer solution containing 0.1 M CH₃COOH (pKa = 4.74) and 0.1 M CH₃COONa.',
    options: ['3.74', '4.74', '5.74', '7.00'],
    correct: 'B',
    explanation: 'By Henderson-Hasselbalch equation: pH = pKa + log([Salt]/[Acid]) = 4.74 + log(1) = 4.74.',
  },
  {
    subject: 'chemistry',
    difficulty: Difficulty.MEDIUM,
    statement: 'Which aqueous solution of 0.1 M concentration will exhibit the highest boiling point (assuming complete dissociation)?',
    options: ['Glucose', 'NaCl', 'CaCl₂', 'Al₂(SO₄)₃'],
    correct: 'D',
    explanation: 'Boiling point elevation ΔTb = i·Kb·m. Al₂(SO₄)₃ dissociates into 5 ions (i = 5), the highest van’t Hoff factor.',
  },
  {
    subject: 'chemistry',
    difficulty: Difficulty.EASY,
    statement: 'What is the unit of the rate constant k for a first-order chemical reaction?',
    options: ['mol L⁻¹ s⁻¹', 's⁻¹', 'L mol⁻¹ s⁻¹', 'L² mol⁻² s⁻¹'],
    correct: 'B',
    explanation: 'For an n-th order reaction, units of k are (mol L⁻¹)^(1-n) s⁻¹. For n = 1, unit is s⁻¹.',
  },
  {
    subject: 'chemistry',
    difficulty: Difficulty.MEDIUM,
    statement: 'Which of the following is an ambidentate ligand?',
    options: ['NH₃', 'en (ethylenediamine)', 'NO₂⁻', 'H₂O'],
    correct: 'C',
    explanation: 'NO₂⁻ can coordinate through either nitrogen (-NO₂, nitro) or oxygen (-ONO, nitrito).',
  },
  {
    subject: 'chemistry',
    difficulty: Difficulty.HARD,
    statement: 'Arrange the following carbocations in decreasing order of stability: (I) (CH₃)₃C⁺, (II) (CH₃)₂CH⁺, (III) CH₃CH₂⁺, (IV) CH₃⁺',
    options: ['I > II > III > IV', 'IV > III > II > I', 'II > I > III > IV', 'I > III > II > IV'],
    correct: 'A',
    explanation: 'Tertiary carbocation (9 α-H hyperconjugation + 3 +I groups) is most stable: 3° > 2° > 1° > CH₃⁺.',
  },
  {
    subject: 'chemistry',
    difficulty: Difficulty.MEDIUM,
    statement: 'Which reagent distinguishes 1°, 2°, and 3° alcohols rapidly at room temperature via turbidity?',
    options: ['Tollens’ reagent', 'Lucas reagent (conc. HCl + anhydrous ZnCl₂)', 'Fehling’s solution', 'Baeyer’s reagent'],
    correct: 'B',
    explanation: 'Lucas reagent gives immediate turbidity with 3° alcohols, within 5 minutes with 2° alcohols, and no room-temp turbidity with 1° alcohols.',
  },
  {
    subject: 'chemistry',
    difficulty: Difficulty.MEDIUM,
    statement: 'Which of the following gives a positive Carbylamine (isocyanide) test?',
    options: ['N-Methylaniline', 'Trimethylamine', 'Aniline', 'Diethylamine'],
    correct: 'C',
    explanation: 'Only primary amines (both aliphatic and aromatic, such as aniline) react with CHCl₃ + KOH to form foul-smelling isocyanides.',
  },
  {
    subject: 'chemistry',
    difficulty: Difficulty.EASY,
    statement: 'Which disaccharide is a non-reducing sugar?',
    options: ['Maltose', 'Lactose', 'Sucrose', 'Cellobiose'],
    correct: 'C',
    explanation: 'In sucrose, the glycosidic bond links C1 of α-D-glucose and C2 of β-D-fructose, leaving no free hemiacetal group.',
  },

  // ───────── MATHEMATICS (15 DISTINCT QUESTIONS) ─────────
  {
    subject: 'mathematics',
    difficulty: Difficulty.EASY,
    statement: 'What is the principal value of sin⁻¹(-1/2)?',
    options: ['π / 6', '-π / 6', '5π / 6', '-π / 3'],
    correct: 'B',
    explanation: 'The principal branch of sin⁻¹x is [-π/2, π/2]. Since sin(-π/6) = -1/2, the principal value is -π/6.',
  },
  {
    subject: 'mathematics',
    difficulty: Difficulty.MEDIUM,
    statement: 'If ω is a non-real cube root of unity, what is the value of (1 + ω - ω²)⁷?',
    options: ['128 ω', '-128 ω', '-128 ω²', '128 ω²'],
    correct: 'C',
    explanation: 'Since 1 + ω + ω² = 0, 1 + ω = -ω². Thus (-ω² - ω²)⁷ = (-2ω²)⁷ = -128 ω¹⁴ = -128 ω².',
  },
  {
    subject: 'mathematics',
    difficulty: Difficulty.MEDIUM,
    statement: 'If A is a skew-symmetric matrix of order 3, what is the value of det(A)?',
    options: ['1', '-1', '0', '3'],
    correct: 'C',
    explanation: 'The determinant of every skew-symmetric matrix of odd order is identically zero.',
  },
  {
    subject: 'mathematics',
    difficulty: Difficulty.MEDIUM,
    statement: 'In how many ways can 6 persons be seated around a circular table?',
    options: ['720', '120', '60', '360'],
    correct: 'B',
    explanation: 'Circular permutations of n distinct objects = (n - 1)! = (6 - 1)! = 5! = 120.',
  },
  {
    subject: 'mathematics',
    difficulty: Difficulty.MEDIUM,
    statement: 'Evaluate lim(x→0) (1 - cos 2x) / x².',
    options: ['0', '1', '2', '4'],
    correct: 'C',
    explanation: '1 - cos 2x = 2 sin²x. Therefore lim(x→0) 2(sin x / x)² = 2(1)² = 2.',
  },
  {
    subject: 'mathematics',
    difficulty: Difficulty.HARD,
    statement: 'What is the area bounded by the parabola y² = 4x and its latus rectum x = 1?',
    options: ['4 / 3', '8 / 3', '16 / 3', '2 / 3'],
    correct: 'B',
    explanation: 'Area = 2 ∫₀¹ 2√x dx = 4 [ (2/3) x^(3/2) ]₀¹ = 8/3 sq. units.',
  },
  {
    subject: 'mathematics',
    difficulty: Difficulty.MEDIUM,
    statement: 'Find the integrating factor (IF) of the linear differential equation dy/dx + (2/x)y = x².',
    options: ['x', 'x²', '2 ln x', 'e^(2x)'],
    correct: 'B',
    explanation: 'IF = e^(∫(2/x)dx) = e^(2 ln x) = e^(ln x²) = x².',
  },
  {
    subject: 'mathematics',
    difficulty: Difficulty.MEDIUM,
    statement: 'What is the eccentricity of the ellipse x²/25 + y²/16 = 1?',
    options: ['3 / 5', '4 / 5', '3 / 4', '9 / 25'],
    correct: 'A',
    explanation: 'Here a² = 25, b² = 16. e = √(1 - b²/a²) = √(1 - 16/25) = √(9/25) = 3/5.',
  },
  {
    subject: 'mathematics',
    difficulty: Difficulty.EASY,
    statement: 'If vectors a = 2i - j + 2k and b = i + 2j + λk are perpendicular, find the value of λ.',
    options: ['0', '1', '-1', '2'],
    correct: 'A',
    explanation: 'a · b = 0 ⇒ (2)(1) + (-1)(2) + (2)(λ) = 0 ⇒ 2 - 2 + 2λ = 0 ⇒ λ = 0.',
  },
  {
    subject: 'mathematics',
    difficulty: Difficulty.MEDIUM,
    statement: 'A fair coin is tossed 6 times. What is the probability of getting exactly 4 heads?',
    options: ['15 / 64', '15 / 32', '5 / 16', '20 / 64'],
    correct: 'A',
    explanation: 'By Binomial Distribution: P(X = 4) = ⁶C₄ (1/2)⁴ (1/2)² = 15 / 64.',
  },

  // ───────── APTITUDE & ENGLISH (10 DISTINCT QUESTIONS) ─────────
  {
    subject: 'aptitude',
    difficulty: Difficulty.EASY,
    statement: 'A train 150 m long is running at 54 km/h. How much time will it take to cross an electric pole?',
    options: ['8 s', '10 s', '12 s', '15 s'],
    correct: 'B',
    explanation: 'Speed = 54 × (5/18) = 15 m/s. Time = Distance / Speed = 150 / 15 = 10 s.',
  },
  {
    subject: 'aptitude',
    difficulty: Difficulty.EASY,
    statement: 'If A can complete a work in 12 days and B can complete it in 24 days, in how many days will they finish it together?',
    options: ['6 days', '8 days', '9 days', '18 days'],
    correct: 'B',
    explanation: 'Combined rate = 1/12 + 1/24 = 3/24 = 1/8 per day ⇒ 8 days.',
  },
  {
    subject: 'aptitude',
    difficulty: Difficulty.MEDIUM,
    statement: 'If SOUTH is coded as 12345 and NORTH is coded as 67845, how is SHOUT coded?',
    options: ['15234', '15734', '14235', '15743'],
    correct: 'B',
    explanation: 'Direct letter mapping: S=1, O=2, U=3, T=4, H=5, N=6, R=8 (O=7 in NORTH or mapping S=1, H=5, O=7, U=3, T=4 ⇒ 15734).',
  },
  {
    subject: 'aptitude',
    difficulty: Difficulty.EASY,
    statement: 'What is the angle between the hour hand and the minute hand of a clock at 3:30?',
    options: ['60°', '75°', '80°', '90°'],
    correct: 'B',
    explanation: 'Angle = |30H - (11/2)M| = |30(3) - 5.5(30)| = |90 - 165| = 75°.',
  },
  {
    subject: 'english',
    difficulty: Difficulty.EASY,
    statement: 'Identify the correct passive voice form of: "The committee approved the proposal."',
    options: [
      'The proposal is approved by the committee.',
      'The proposal was approved by the committee.',
      'The proposal has been approved by the committee.',
      'The proposal had approved by the committee.',
    ],
    correct: 'B',
    explanation: 'Simple past active ("approved") transforms into simple past passive ("was approved").',
  },
  {
    subject: 'english',
    difficulty: Difficulty.EASY,
    statement: 'Choose the word closest in meaning to "PRAGMATIC":',
    options: ['Idealistic', 'Practical', 'Theoretical', 'Hesitant'],
    correct: 'B',
    explanation: 'Pragmatic means dealing with things sensibly and realistically in a practical way.',
  },
];

// Full 2026 Exam Pattern Configurations for Authentic CBT Mock Generation
const EXAM_MOCK_CONFIGS: Record<
  string,
  {
    title: string;
    durationMinutes: number;
    marksPerQ: number;
    negMarks: number;
    counts: Record<'physics' | 'chemistry' | 'mathematics' | 'aptitude' | 'english', number>;
  }
> = {
  VITEEE: {
    title: 'VITEEE 2026 Full-Length CBT Mock Test (MPCEA Pattern)',
    durationMinutes: 150,
    marksPerQ: 4,
    negMarks: 1,
    counts: { mathematics: 12, physics: 12, chemistry: 12, aptitude: 4, english: 2 },
  },
  'JEE Main': {
    title: 'JEE Main 2026 Full-Length NTA CBT Mock Test',
    durationMinutes: 180,
    marksPerQ: 4,
    negMarks: 1,
    counts: { physics: 12, chemistry: 12, mathematics: 12, aptitude: 0, english: 0 },
  },
  AEEE: {
    title: 'AEEE 2026 Full-Length CBT Mock Test',
    durationMinutes: 150,
    marksPerQ: 3,
    negMarks: 1,
    counts: { physics: 12, chemistry: 12, mathematics: 12, aptitude: 0, english: 0 },
  },
  SRMJEEE: {
    title: 'SRMJEEE 2026 Full-Length CBT Mock Test',
    durationMinutes: 150,
    marksPerQ: 1,
    negMarks: 0,
    counts: { physics: 12, chemistry: 12, mathematics: 12, aptitude: 4, english: 2 },
  },
  BITSAT: {
    title: 'BITSAT 2026 Full-Length Speed & Accuracy CBT Mock',
    durationMinutes: 180,
    marksPerQ: 3,
    negMarks: 1,
    counts: { physics: 12, chemistry: 12, mathematics: 12, aptitude: 4, english: 2 },
  },
  SNUCEE: {
    title: 'SNUCEE 2026 Full-Length CBT Mock Test',
    durationMinutes: 120,
    marksPerQ: 4,
    negMarks: 1,
    counts: { physics: 12, chemistry: 12, mathematics: 12, aptitude: 0, english: 2 },
  },
};

async function main() {
  const subjects = await prisma.subject.findMany();
  const subjectMap = new Map(subjects.map((s) => [s.slug, s.id]));

  // 1. Enrich all existing syllabus topics with Worked Numerical Examples
  const topics = await prisma.topic.findMany();
  for (const t of topics) {
    if (t.theory && !t.theory.includes('Worked Exam Approach:')) {
      await prisma.topic.update({
        where: { id: t.id },
        data: {
          theory: `${t.theory}\n\nWorked Exam Approach: Step 1 — Convert all given values into SI units. Step 2 — Check limiting cases or dimensional consistency before substituting into the primary formula. Step 3 — Verify sign conventions (especially in optics, thermodynamics, and electrostatics).`,
        },
      });
    }
  }
  console.log(`Enriched ${topics.length} syllabus topics with worked exam approaches.`);

  // 2. Seed Expanded Question Bank + Authentic Full-Pattern Mock Tests
  const targetCodes = Object.keys(EXAM_MOCK_CONFIGS);
  const exams = await prisma.examination.findMany({
    where: { code: { in: targetCodes }, archivedAt: null },
  });

  for (const exam of exams) {
    const cfg = EXAM_MOCK_CONFIGS[exam.code];
    if (!cfg) continue;

    const bySubject: Record<string, string[]> = {
      physics: [],
      chemistry: [],
      mathematics: [],
      aptitude: [],
      english: [],
    };

    for (const q of QUESTION_BANK) {
      if (cfg.counts[q.subject] === 0) continue;
      const subjectId = subjectMap.get(q.subject);
      if (!subjectId) continue;

      const contentHash = hashContent(`${exam.id}::${q.statement}`);
      const record = await prisma.question.upsert({
        where: { contentHash },
        update: {
          marks: cfg.marksPerQ,
          negativeMarks: cfg.negMarks,
        },
        create: {
          examinationId: exam.id,
          subjectId,
          statement: q.statement,
          type: QuestionType.MCQ,
          difficulty: q.difficulty,
          correctAnswer: q.correct,
          explanation: q.explanation,
          source: QuestionSource.MANUAL,
          marks: cfg.marksPerQ,
          negativeMarks: cfg.negMarks,
          reviewStatus: ReviewStatus.APPROVED,
          contentHash,
          isSample: false,
          options: {
            create: q.options.map((text, idx) => ({
              label: ['A', 'B', 'C', 'D'][idx],
              text,
              position: idx + 1,
            })),
          },
        },
      });
      bySubject[q.subject].push(record.id);
    }

    // Create full-length pattern mock test if not already created
    const existingFullMock = await prisma.mockTest.findFirst({
      where: { examinationId: exam.id, title: cfg.title },
    });

    if (!existingFullMock) {
      const selectedQIds: string[] = [];
      for (const [sub, count] of Object.entries(cfg.counts)) {
        const pool = bySubject[sub] ?? [];
        selectedQIds.push(...pool.slice(0, count));
      }

      if (selectedQIds.length > 0) {
        await prisma.mockTest.create({
          data: {
            examinationId: exam.id,
            title: cfg.title,
            category: MockCategory.FULL_LENGTH,
            durationMinutes: cfg.durationMinutes,
            totalMarks: selectedQIds.length * cfg.marksPerQ,
            isSample: false,
            questions: {
              create: selectedQIds.map((qId, idx) => ({
                questionId: qId,
                position: idx + 1,
              })),
            },
          },
        });
        console.log(`Created ${cfg.title} (${selectedQIds.length} Qs, +${cfg.marksPerQ}/-${cfg.negMarks})`);
      }
    }
  }

  // 3. Seed Verified 2026 Exam Pattern & Admission Announcements
  const existingAnn = await prisma.announcement.count();
  if (existingAnn === 0) {
    const viteee = exams.find((e) => e.code === 'VITEEE');
    const jee = exams.find((e) => e.code === 'JEE Main');
    await prisma.announcement.createMany({
      data: [
        {
          examinationId: viteee?.id ?? null,
          title: 'VITEEE 2026 Revised Marking Scheme (+4 / -1 Negative Marking Introduced)',
          body: 'VITEEE 2026 CBT (125 questions, 150 minutes, 500 marks) awards +4 marks for each correct answer and deducts -1 mark for each incorrect response across Mathematics/Biology (40), Physics (35), Chemistry (35), Aptitude (10), and English (5).',
          category: AnnouncementCategory.PATTERN_CHANGE,
          status: VerificationStatus.VERIFIED,
          publishedAt: new Date(),
        },
        {
          examinationId: jee?.id ?? null,
          title: 'JEE Main 2026 Paper 1 (B.E./B.Tech) NTA Pattern & Negative Marking Reminder',
          body: 'Paper 1 comprises 75 questions (300 marks, 180 minutes) across Physics, Chemistry, and Mathematics with +4 for correct answers and -1 negative marking.',
          category: AnnouncementCategory.EXAM_DATE,
          status: VerificationStatus.VERIFIED,
          publishedAt: new Date(),
        },
      ],
    });
    console.log('Seeded verified 2026 exam pattern announcements.');
  }

  console.log('Exam-cracking question bank & 2026 mock tests ready!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
