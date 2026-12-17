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
            theory: 'Horizontal x=u cos(th) t (zero accel) and vertical y=u sin(th) t - 0.5 g t^2 are independent. Relative velocity v_AB=v_A-v_B.',
            formulas: 'T=(2u sin th)/g | H=(u^2 sin^2 th)/(2g) | R=(u^2 sin 2th)/g | v_AB=v_A-v_B',
            shortNotes: 'P1
Principle: 2D projectile independence
Given: u=20 m/s, th=30 deg, g=10
Steps: T=2s -> H=5m -> R=34.64m
Answer: T=2s, H=5m, R=34.64m',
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
            theory: 'W_all=Delta K always; mechanical energy conserved if W_nc=0. Linear momentum conserved when F_ext=0.',
            formulas: 'W_all=Delta K | E=K+U (W_nc=0) | p_i=p_f (F_ext=0)',
            shortNotes: 'P1
Principle: 1D momentum conservation
Given: m1=2kg at 6m/s + m2=4kg at rest, stick
Steps: 6v=12 => v=2 m/s -> loss=24 J
Answer: v=2 m/s, loss=24 J',
          },
          {
            title: 'Moment of Inertia & Rolling Motion',
            difficulty: Difficulty.HARD,
            estimatedMinutes: 90,
            theory: 'Parallel axis I=I_cm+Md^2; pure rolling v_cm=omega R; K_tot=0.5 M v_cm^2 + 0.5 I_cm omega^2.',
            formulas: 'I=I_cm+Md^2 | v_cm=omega R | a_cm=g sin(th)/(1+I_cm/(MR^2))',
            shortNotes: 'P1
Principle: Rolling incline accel
Given: Cylinder I_cm=0.5MR^2, th=30 deg, g=10
Steps: a=5/(1+0.5)=3.33 m/s^2
Answer: 3.33 m/s^2',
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
            theory: 'Gauss oint E.dA=q_enc/eps0; E=-grad V. Parallel cap C0=eps0 A/d, dielectric C=kappa C0, U=0.5 CV^2.',
            formulas: 'oint E.dA=q_enc/eps0 | C0=eps0 A/d | C=kappa C0 | U=0.5 CV^2',
            shortNotes: 'P1
Principle: Isolated dielectric cap
Given: C0=6uF, V0=100V, kappa=3, open
Steps: Q=600uC -> C=18uF -> V=33.33V -> U=0.01J
Answer: C=18uF, V=33.33V, U=0.01J',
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
            theory: 'Photoelectric K_max=h(nu-nu_0)=e V_stop, work function phi_0=h nu_0. Line spectra 1/lam=R_H(1/n1^2-1/n2^2).',
            formulas: 'K_max=h(nu-nu_0)=e V_stop | phi_0=h nu_0 | 1/lam=R_H(1/n1^2-1/n2^2)',
            shortNotes: 'P1
Principle: Stopping potential
Given: phi_0=2.0 eV, E=3.2 eV
Steps: K_max=1.2 eV => V_stop=1.2 V
Answer: 1.2 V',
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
            theory: 'Entropy dS_rev=dq_rev/T; Delta G=Delta H-T Delta S (<0 spontaneous at const T,P); Kp=Kc(RT)^(Delta n_g).',
            formulas: 'Delta G=Delta H-T Delta S | Kp=Kc(RT)^(Delta n_g) | Delta G_0=-RT ln K',
            shortNotes: 'P1
Principle: Gibbs free energy
Given: dH=-100kJ, dS=-200J/K, T=300K
Steps: dG=-100-300(-0.2)=-40kJ < 0 (spontaneous)
Answer: Spontaneous (-40 kJ)',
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
            theory: 'Steric no. (sigma+lp) gives sp(2), sp2(3), sp3(4), sp3d(5), sp3d2(6); lp-lp>lp-bp>bp-bp; CFT splits d into t2g and eg.',
            formulas: 'SN=sigma+lp | Delta_t~(4/9)Delta_o',
            shortNotes: 'P1
Principle: Hybridization of NH3
Given: 3 sigma + 1 lp on N
Steps: SN=4 => sp3, trigonal pyramidal
Answer: sp3, pyramidal',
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
            theory: 'Nucleophilic addition to C=O: aldehydes > ketones; alpha-H gives aldol; non-enolizable aldehydes give Cannizzaro.',
            formulas: 'Reactivity: HCHO>RCHO>R2CO | Aldol (alpha-H) | Cannizzaro (no alpha-H)',
            shortNotes: 'P1
Principle: Aldol vs Cannizzaro
Given: CH3CHO vs HCHO in conc. OH-
Steps: CH3CHO has alpha-H -> aldol; HCHO has none -> Cannizzaro
Answer: CH3CHO: Aldol, HCHO: Cannizzaro',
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
            theory: 'Continuous at a if LHL=RHL=f(a). f_prime>0 increasing, f_prime<0 decreasing, f_double_prime>0 local min.',
            formulas: 'f_prime(c)=0 | f_double_prime(c)>0 => local min',
            shortNotes: 'P1
Principle: Local extremum
Given: f(x)=x^2-6x+5
Steps: f_prime=2x-6=0 => x=3; f_double_prime=2>0 => min -4
Answer: Min -4 at x=3',
          },
          {
            title: 'Definite Integrals & Differential Equations',
            difficulty: Difficulty.HARD,
            estimatedMinutes: 85,
            theory: 'int_a^b f(x)dx=F(b)-F(a); even f: int_{-a}^a = 2 int_0^a, odd f: 0. Separable dy/dx=g(x)h(y).',
            formulas: 'int_{-a}^a even = 2 int_0^a | ln|y|=x+C',
            shortNotes: 'P1
Principle: Odd integral & separable ODE
Given: int_{-2}^2 x^3 dx and dy/dx=2x
Steps: x^3 odd -> 0; y=x^2+C
Answer: 0 and y=x^2+C',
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
            theory: 'Cramer x_i=det(A_i)/det(A) when det(A)!=0. Line r=a+lam d.',
            formulas: 'x_i=det(A_i)/det(A) | r=a+lam d',
            shortNotes: 'P1
Principle: 2x2 linear system
Given: x+y=5, 2x-y=1
Steps: det(A)=-3, det(Ax)=-6 => x=2, y=3
Answer: x=2, y=3',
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
            theory: 'Check differences/ratios/squares/letter shifts; successive changes multiply by (1+-r/100).',
            formulas: 'Net factor=(1+r1/100)(1+r2/100)',
            shortNotes: 'P1
Principle: Successive change
Given: +20% then -20% on 100
Steps: 100*1.2*0.8=96 => net -4%
Answer: 96 (-4%)',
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
            theory: 'Verb agrees with head noun (ignore along with/as well as); either/neither...or/nor agrees with nearer subject.',
            formulas: 'Head noun -> verb | Either/Neither A or/nor B -> B',
            shortNotes: 'P1
Principle: Agreement rule
Given: Neither teacher nor students ___ absent
Steps: Students plural -> were
Answer: were',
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
