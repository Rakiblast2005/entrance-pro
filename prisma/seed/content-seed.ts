import { Difficulty, QuestionType, QuestionSource, ReviewStatus, MockCategory, VerificationStatus } from '@prisma/client';
import { createHash } from 'crypto';
import { createPrisma } from '../../src/lib/prisma-client';

const prisma = createPrisma();

function hashContent(text: string): string {
  return createHash('sha256').update(text.trim().toLowerCase()).digest('hex');
}

const CORE_SUBJECTS = [
  { slug: 'physics', name: 'Physics' },
  { slug: 'chemistry', name: 'Chemistry' },
  { slug: 'mathematics', name: 'Mathematics' },
  { slug: 'english', name: 'English' },
  { slug: 'aptitude', name: 'Aptitude & Logical Reasoning' },
];

const TARGET_EXAM_CODES = ['AEEE', 'VITEEE', 'SRMJEEE', 'SNUCEE', 'JEE-MAIN', 'JEEMAIN', 'BITSAT', 'MET', 'COMEDK'];

const SYLLABUS_DATA = [
  {
    subjectSlug: 'physics',
    unitTitle: 'Unit 1: Mechanics & Properties of Matter',
    chapters: [
      {
        title: 'Kinematics & Laws of Motion',
        topics: [
          {
            title: 'Projectile Motion & Relative Velocity',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 60,
            theory:
              'Projectile motion is two-dimensional motion under constant gravitational acceleration g directed vertically downwards. Horizontal velocity remains constant (u cos θ) while vertical velocity changes uniformly (u sin θ - gt).',
            formulas:
              'Time of Flight: T = (2u sin θ)/g\nMax Height: H = (u² sin² θ)/(2g)\nHorizontal Range: R = (u² sin 2θ)/g\nTrajectory: y = x tan θ - (gx²)/(2u² cos² θ)',
            shortNotes:
              '• Maximum range occurs at θ = 45° (R_max = u²/g).\n• Complementary angles θ and (90° - θ) yield identical horizontal ranges.\n• At the highest point, vertical velocity is zero and kinetic energy is K cos² θ.',
          },
          {
            title: 'Newton’s Laws, Friction & Circular Dynamics',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 75,
            theory:
              'Newton’s Second Law states F_net = dp/dt = ma for constant mass. Static friction self-adjusts up to f_s(max) = μ_s N, whereas kinetic friction remains constant at f_k = μ_k N. Banking of roads provides centripetal force without relying solely on friction.',
            formulas:
              'Limiting Friction: f_max = μ_s N\nAngle of Repose: tan α = μ_s\nMax safe speed on banked road: v_max = √[Rg(μ_s + tan θ)/(1 - μ_s tan θ)]',
            shortNotes:
              '• Always draw a Free Body Diagram (FBD) before resolving forces.\n• Pseudo force (-ma_frame) applies only in non-inertial reference frames.\n• Centripetal acceleration a_c = v²/r = ω²r always points toward the center.',
          },
        ],
      },
      {
        title: 'Work, Energy, Power & Rotational Motion',
        topics: [
          {
            title: 'Work-Energy Theorem & Conservation of Momentum',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 60,
            theory:
              'The Work-Energy Theorem states that the net work done by all forces (conservative and non-conservative) equals the change in kinetic energy. Linear momentum is conserved whenever net external force on a system is zero.',
            formulas:
              'W_net = ΔK = K_f - K_i\nSpring Potential Energy: U = ½kx²\nCoefficient of Restitution: e = (v₂ - v₁)/(u₁ - u₂)',
            shortNotes:
              '• For elastic collisions: e = 1 (both momentum and KE conserved).\n• For perfectly inelastic collisions: e = 0 (bodies stick together).\n• Power P = F · v = Fv cos θ.',
          },
          {
            title: 'Moment of Inertia & Rolling Motion',
            difficulty: Difficulty.HARD,
            estimatedMinutes: 90,
            theory:
              'Moment of inertia I is the rotational analogue of mass (I = Σ m_i r_i²). Pure rolling without slipping requires v_cm = ωR at the point of contact.',
            formulas:
              'Parallel Axis: I = I_cm + Md²\nPerpendicular Axis: I_z = I_x + I_y\nRolling KE: K = ½Mv²(1 + k²/R²)\nAcceleration on incline: a = (g sin θ)/(1 + k²/R²)',
            shortNotes:
              '• Solid sphere (I = 2/5 MR²) rolls down an incline faster than a disc (1/2 MR²) or ring (MR²).\n• Angular momentum L = Iω is conserved when net external torque τ_ext = 0.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'physics',
    unitTitle: 'Unit 2: Electrodynamics & Modern Physics',
    chapters: [
      {
        title: 'Electrostatics & Current Electricity',
        topics: [
          {
            title: 'Gauss’s Law, Electric Potential & Capacitors',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 75,
            theory:
              'Gauss’s Law relates net electric flux through a closed surface to enclosed charge. Inserting a dielectric of constant K increases parallel-plate capacitance by a factor of K.',
            formulas:
              'Φ = ∮ E · dA = q_enc / ε₀\nC = Kε₀A / d\nEnergy Stored: U = ½CV² = Q²/(2C)\nDrift Velocity: v_d = (eEτ)/m',
            shortNotes:
              '• Electric field inside a conductor in electrostatic equilibrium is zero.\n• If battery remains connected, V is constant; if disconnected, Q is constant.',
          },
        ],
      },
      {
        title: 'Modern Physics (Dual Nature, Atoms & Nuclei)',
        topics: [
          {
            title: 'Photoelectric Effect & Bohr’s Atomic Model',
            difficulty: Difficulty.EASY,
            estimatedMinutes: 50,
            theory:
              'Einstein’s photoelectric equation explains instantaneous electron emission above threshold frequency ν₀. In Bohr’s model, angular momentum is quantized as L = nh/2π.',
            formulas:
              'K_max = hν - φ₀ = eV₀\nde Broglie Wavelength: λ = h/p = h/√(2mK)\nHydrogen Energy: E_n = -13.6 / n² eV\nRadius: r_n = 0.529 n² Å',
            shortNotes:
              '• Stopping potential V₀ depends on frequency, NOT intensity.\n• Photocurrent is directly proportional to light intensity.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'chemistry',
    unitTitle: 'Unit 1: Physical, Organic & Inorganic Chemistry',
    chapters: [
      {
        title: 'Chemical Thermodynamics & Equilibrium',
        topics: [
          {
            title: 'First & Second Laws, Gibbs Free Energy & Kp/Kc',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 65,
            theory:
              'Spontaneity at constant temperature and pressure is governed by Gibbs free energy (ΔG = ΔH - TΔS < 0). Equilibrium constants Kp and Kc depend solely on temperature.',
            formulas:
              'ΔU = q + w\nΔH = ΔU + Δn_g RT\nΔG° = -RT ln K_eq\nK_p = K_c (RT)^(Δn_g)',
            shortNotes:
              '• If ΔG < 0: spontaneous; ΔG = 0: equilibrium; ΔG > 0: non-spontaneous.\n• Increasing pressure shifts equilibrium toward fewer gaseous moles.',
          },
        ],
      },
      {
        title: 'Chemical Bonding & Coordination Compounds',
        topics: [
          {
            title: 'VSEPR, Hybridization & Crystal Field Theory (CFT)',
            difficulty: Difficulty.EASY,
            estimatedMinutes: 55,
            theory:
              'Hybridization determines molecular geometry. In octahedral complexes, d-orbitals split into lower-energy t₂g and higher-energy e_g sets separated by Δ₀.',
            formulas:
              'Steric Number = ½(V + M - C + A)\nSpin-only Magnetic Moment: μ = √[n(n + 2)] BM',
            shortNotes:
              '• Strong-field ligands (CN⁻, CO, en) cause pairing (low spin).\n• Weak-field ligands (I⁻, Br⁻, Cl⁻, F⁻, H₂O) give high-spin complexes.',
          },
        ],
      },
      {
        title: 'Aldehydes, Ketones & Reaction Mechanisms',
        topics: [
          {
            title: 'Nucleophilic Addition, Aldol & Cannizzaro Reactions',
            difficulty: Difficulty.HARD,
            estimatedMinutes: 70,
            theory:
              'Aldehydes are more reactive than ketones toward nucleophilic addition due to lesser steric hindrance and lower +I inductive effect. Aldehydes with α-hydrogen undergo Aldol condensation; those without α-hydrogen undergo Cannizzaro disproportionation.',
            formulas:
              'Tollens’ Test: RCHO + 2[Ag(NH₃)₂]⁺ + 3OH⁻ → RCOO⁻ + 2Ag↓ + 4NH₃ + 2H₂O',
            shortNotes:
              '• Formaldehyde and benzaldehyde lack α-H → give Cannizzaro reaction.\n• Methyl ketones (CH₃CO-) give a positive yellow iodoform test (CHI₃).',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'mathematics',
    unitTitle: 'Unit 1: Calculus, Algebra & Coordinate Geometry',
    chapters: [
      {
        title: 'Differential & Integral Calculus',
        topics: [
          {
            title: 'Limits, Continuity & Applications of Derivatives',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 75,
            theory:
              'L’Hôpital’s Rule resolves 0/0 and ∞/∞ indeterminate forms by differentiating numerator and denominator independently. Maxima and minima occur at critical points where f′(x) = 0 or is undefined.',
            formulas:
              'lim(x→0) (sin x)/x = 1\nlim(x→0) (1 + x)^(1/x) = e\nSecond Derivative Test: f″(c) < 0 ⇒ Local Maximum',
            shortNotes:
              '• Differentiability always implies continuity, but continuity does not guarantee differentiability (e.g., |x| at x = 0).\n• Always check boundary endpoints for global extrema on [a, b].',
          },
          {
            title: 'Definite Integrals & Differential Equations',
            difficulty: Difficulty.HARD,
            estimatedMinutes: 85,
            theory:
              'King’s property ∫_a^b f(x)dx = ∫_a^b f(a + b - x)dx simplifies trigonometric definite integrals rapidly. First-order linear ODEs are solved using Integrating Factors.',
            formulas:
              'King’s Property: ∫₀^a f(x)dx = ∫₀^a f(a - x)dx\nLinear ODE: dy/dx + Py = Q ⇒ IF = e^(∫P dx)',
            shortNotes:
              '• If f(-x) = -f(x) (odd), ∫_{-a}^a f(x)dx = 0.\n• Order of an ODE is the highest derivative; degree is its power after clearing radicals.',
          },
        ],
      },
      {
        title: 'Matrices, Determinants & Vectors',
        topics: [
          {
            title: 'Inverse of a Matrix, Cramer’s Rule & 3D Lines',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 65,
            theory:
              'A square matrix A is invertible iff det(A) ≠ 0. System AX = B has a unique solution when |A| ≠ 0.',
            formulas:
              'A⁻¹ = adj(A) / |A|\n|adj(A)| = |A|^(n-1)\nShortest Distance between skew lines: d = |(a₂ - a₁)·(b₁ × b₂)| / |b₁ × b₂|',
            shortNotes:
              '• (AB)⁻¹ = B⁻¹A⁻¹ and (AB)^T = B^T A^T.\n• Two vectors are perpendicular iff a · b = 0.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'aptitude',
    unitTitle: 'Unit 1: Quantitative & Logical Reasoning',
    chapters: [
      {
        title: 'Series, Syllogisms & Data Interpretation',
        topics: [
          {
            title: 'Number Series, Coding-Decoding & Percentages',
            difficulty: Difficulty.EASY,
            estimatedMinutes: 40,
            theory:
              'Entrance aptitude sections test pattern recognition, ratio-proportion, work-time, and deductive syllogisms under strict time pressure.',
            formulas:
              'Successive % change = a + b + (ab)/100\nWork Rate: 1/T_total = 1/T₁ + 1/T₂',
            shortNotes:
              '• Check differences of differences first for polynomial number series.\n• Use Venn diagrams to verify “Some” and “All” syllogism conclusions.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'english',
    unitTitle: 'Unit 1: Reading Comprehension & Grammar',
    chapters: [
      {
        title: 'Error Spotting, Vocabulary & Passages',
        topics: [
          {
            title: 'Subject-Verb Agreement, Prepositions & Synonyms',
            difficulty: Difficulty.EASY,
            estimatedMinutes: 35,
            theory:
              'Focuses on subject-verb concord with collective nouns, conditional clauses, and contextual vocabulary inference.',
            formulas:
              'Neither A nor B + verb agreeing with B\nEach/Everyone + Singular Verb',
            shortNotes:
              '• Eliminate answers containing extreme generalizations not supported by the passage.',
          },
        ],
      },
    ],
  },
];

const SAMPLE_QUESTIONS = [
  {
    subjectSlug: 'physics',
    statement:
      'A projectile is launched with an initial speed of 20 m/s at an angle of 30° above the horizontal. Taking g = 10 m/s², what is the maximum height reached by the projectile?',
    options: [
      { label: 'A', text: '5 m' },
      { label: 'B', text: '10 m' },
      { label: 'C', text: '15 m' },
      { label: 'D', text: '20 m' },
    ],
    correctAnswer: 'A',
    explanation: 'Using H = (u² sin²θ)/(2g) = (400 × 0.25)/(20) = 5 m.',
    difficulty: Difficulty.EASY,
    marks: 3,
    negativeMarks: 1,
  },
  {
    subjectSlug: 'physics',
    statement:
      'A solid sphere, a uniform circular disc, and a thin circular ring of the same mass and radius are released simultaneously from rest at the top of an inclined plane. Which body reaches the bottom first?',
    options: [
      { label: 'A', text: 'Thin circular ring' },
      { label: 'B', text: 'Uniform circular disc' },
      { label: 'C', text: 'Solid sphere' },
      { label: 'D', text: 'All reach at the same time' },
    ],
    correctAnswer: 'C',
    explanation:
      'Acceleration down an incline is a = g sinθ / (1 + I/(MR²)). The solid sphere has the lowest moment of inertia factor (2/5 = 0.4), giving it the largest acceleration.',
    difficulty: Difficulty.MEDIUM,
    marks: 3,
    negativeMarks: 1,
  },
  {
    subjectSlug: 'physics',
    statement:
      'In a photoelectric experiment, if the intensity of incident monochromatic light is doubled while keeping its frequency constant above the threshold frequency, what happens to the stopping potential V₀?',
    options: [
      { label: 'A', text: 'It doubles' },
      { label: 'B', text: 'It becomes half' },
      { label: 'C', text: 'It remains unchanged' },
      { label: 'D', text: 'It increases by √2' },
    ],
    correctAnswer: 'C',
    explanation: 'By eV₀ = hν - φ₀, stopping potential depends only on frequency ν and work function φ₀, not on intensity.',
    difficulty: Difficulty.EASY,
    marks: 3,
    negativeMarks: 1,
  },
  {
    subjectSlug: 'chemistry',
    statement: 'Which of the following aldehydes undergoes the Cannizzaro reaction when treated with concentrated NaOH?',
    options: [
      { label: 'A', text: 'Acetaldehyde (CH₃CHO)' },
      { label: 'B', text: 'Benzaldehyde (C₆H₅CHO)' },
      { label: 'C', text: 'Propanal (CH₃CH₂CHO)' },
      { label: 'D', text: 'Phenylacetaldehyde (C₆H₅CH₂CHO)' },
    ],
    correctAnswer: 'B',
    explanation: 'Cannizzaro reaction occurs in aldehydes lacking an α-hydrogen atom. Benzaldehyde has no α-hydrogen.',
    difficulty: Difficulty.MEDIUM,
    marks: 3,
    negativeMarks: 1,
  },
  {
    subjectSlug: 'chemistry',
    statement: 'What is the spin-only magnetic moment (in Bohr Magnetons) of [Fe(CN)₆]⁴⁻?',
    options: [
      { label: 'A', text: '0 BM' },
      { label: 'B', text: '1.73 BM' },
      { label: 'C', text: '4.90 BM' },
      { label: 'D', text: '5.92 BM' },
    ],
    correctAnswer: 'A',
    explanation: 'Fe²⁺ (3d⁶) with strong-field ligand CN⁻ pairs all 6 electrons in t₂g⁶, leaving n = 0 unpaired electrons (μ = 0 BM).',
    difficulty: Difficulty.MEDIUM,
    marks: 3,
    negativeMarks: 1,
  },
  {
    subjectSlug: 'mathematics',
    statement: 'Evaluate the definite integral I = ∫₀^(π/2) [sin³x / (sin³x + cos³x)] dx.',
    options: [
      { label: 'A', text: 'π' },
      { label: 'B', text: 'π / 2' },
      { label: 'C', text: 'π / 4' },
      { label: 'D', text: '0' },
    ],
    correctAnswer: 'C',
    explanation: 'Using King’s property f(x) → f(π/2 - x) gives 2I = ∫₀^(π/2) 1 dx = π/2 ⇒ I = π/4.',
    difficulty: Difficulty.EASY,
    marks: 3,
    negativeMarks: 1,
  },
  {
    subjectSlug: 'mathematics',
    statement: 'If A is a 3 × 3 non-singular matrix such that |A| = 5, what is the value of |adj(A)|?',
    options: [
      { label: 'A', text: '5' },
      { label: 'B', text: '15' },
      { label: 'C', text: '25' },
      { label: 'D', text: '125' },
    ],
    correctAnswer: 'C',
    explanation: 'For an n × n matrix, |adj(A)| = |A|^(n-1) = 5^(3-1) = 25.',
    difficulty: Difficulty.EASY,
    marks: 3,
    negativeMarks: 1,
  },
  {
    subjectSlug: 'aptitude',
    statement: 'Find the next number in the series: 2, 6, 12, 20, 30, ?',
    options: [
      { label: 'A', text: '38' },
      { label: 'B', text: '40' },
      { label: 'C', text: '42' },
      { label: 'D', text: '44' },
    ],
    correctAnswer: 'C',
    explanation: 'Differences are +4, +6, +8, +10, so next is 30 + 12 = 42 (formula n(n+1) for n = 6).',
    difficulty: Difficulty.EASY,
    marks: 3,
    negativeMarks: 1,
  },
  {
    subjectSlug: 'english',
    statement: 'Choose the grammatically correct sentence:',
    options: [
      { label: 'A', text: 'Neither the professor nor the students was present in the lab.' },
      { label: 'B', text: 'Neither the professor nor the students were present in the lab.' },
      { label: 'C', text: 'Neither the professor or the students were present in the lab.' },
      { label: 'D', text: 'Neither the professor nor the students has been present in the lab.' },
    ],
    correctAnswer: 'B',
    explanation: 'With “Neither...nor”, the verb agrees with the closer subject (“students”, plural), requiring “were”.',
    difficulty: Difficulty.EASY,
    marks: 3,
    negativeMarks: 1,
  },
];

async function main() {
  const subjectMap = new Map<string, string>();
  for (const s of CORE_SUBJECTS) {
    const sub = await prisma.subject.upsert({
      where: { slug: s.slug },
      update: { name: s.name },
      create: { slug: s.slug, name: s.name },
    });
    subjectMap.set(s.slug, sub.id);
  }

  const exams = await prisma.examination.findMany({
    where: {
      OR: [
        { code: { in: TARGET_EXAM_CODES } },
        { slug: { in: ['aeee', 'viteee', 'srmjeee', 'snucee', 'jee-main', 'bitsat', 'met', 'comedk-uget'] } },
      ],
    },
  });

  for (const exam of exams) {
    const existingSyllabus = await prisma.syllabus.findUnique({
      where: { examinationId_version: { examinationId: exam.id, version: 1 } },
    });

    const firstTopicBySubject = new Map<string, { chapterId: string; topicId: string }>();

    if (!existingSyllabus) {
      const syllabus = await prisma.syllabus.create({
        data: {
          examinationId: exam.id,
          version: 1,
          status: VerificationStatus.SAMPLE,
          sourceUrl: exam.officialWebsite ?? exam.sourceUrl,
        },
      });

      let unitPos = 1;
      for (const unitSpec of SYLLABUS_DATA) {
        const subjectId = subjectMap.get(unitSpec.subjectSlug);
        if (!subjectId) continue;

        const unit = await prisma.unit.create({
          data: { syllabusId: syllabus.id, subjectId, title: unitSpec.unitTitle, position: unitPos++ },
        });

        let chapPos = 1;
        for (const chapSpec of unitSpec.chapters) {
          const chapter = await prisma.chapter.create({
            data: { unitId: unit.id, title: chapSpec.title, position: chapPos++ },
          });

          let topicPos = 1;
          for (const topicSpec of chapSpec.topics) {
            const topic = await prisma.topic.create({
              data: {
                chapterId: chapter.id,
                title: topicSpec.title,
                position: topicPos++,
                theory: topicSpec.theory,
                formulas: topicSpec.formulas,
                shortNotes: topicSpec.shortNotes,
                difficulty: topicSpec.difficulty,
                estimatedMinutes: topicSpec.estimatedMinutes,
              },
            });

            if (!firstTopicBySubject.has(unitSpec.subjectSlug)) {
              firstTopicBySubject.set(unitSpec.subjectSlug, { chapterId: chapter.id, topicId: topic.id });
            }
          }
        }
      }
      console.log(`Seeded syllabus for ${exam.code}`);
    }

    const createdQuestionIds: string[] = [];
    for (const q of SAMPLE_QUESTIONS) {
      const subjectId = subjectMap.get(q.subjectSlug);
      if (!subjectId) continue;

      const contentHash = hashContent(`${exam.id}::${q.statement}`);
      const link = firstTopicBySubject.get(q.subjectSlug);

      const question = await prisma.question.upsert({
        where: { contentHash },
        update: {},
        create: {
          examinationId: exam.id,
          subjectId,
          chapterId: link?.chapterId ?? null,
          topicId: link?.topicId ?? null,
          statement: q.statement,
          type: QuestionType.MCQ,
          difficulty: q.difficulty,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          source: QuestionSource.MANUAL,
          marks: q.marks,
          negativeMarks: q.negativeMarks,
          reviewStatus: ReviewStatus.APPROVED,
          contentHash,
          isSample: true,
          options: {
            create: q.options.map((opt, idx) => ({ label: opt.label, text: opt.text, position: idx + 1 })),
          },
        },
      });
      createdQuestionIds.push(question.id);
    }

    const existingMock = await prisma.mockTest.findFirst({
      where: { examinationId: exam.id, title: `${exam.code} Diagnostic Starter Test` },
    });

    if (!existingMock && createdQuestionIds.length > 0) {
      await prisma.mockTest.create({
        data: {
          examinationId: exam.id,
          title: `${exam.code} Diagnostic Starter Test`,
          category: MockCategory.DAILY,
          durationMinutes: 15,
          totalMarks: createdQuestionIds.length * 3,
          isSample: true,
          questions: {
            create: createdQuestionIds.map((qId, idx) => ({ questionId: qId, position: idx + 1 })),
          },
        },
      });
      console.log(`Seeded starter mock test for ${exam.code}`);
    }
  }
  console.log('Content seed finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
