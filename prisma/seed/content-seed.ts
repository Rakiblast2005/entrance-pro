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
            theory: `1. Two-Dimensional Independence (Superposition of Motions):\nProjectile motion under uniform gravity g acts along two independent perpendicular axes: horizontal (x) with zero acceleration (a_x = 0) and vertical (y) with constant downward acceleration (a_y = -g). Horizontal velocity component u_x = u cos(theta) stays constant throughout flight, while vertical velocity varies as v_y(t) = u sin(theta) - g t.\n\n2. Trajectory, Time of Flight, Maximum Height & Range:\nEliminating time t between x = (u cos theta)t and y = (u sin theta)t - 0.5 g t^2 gives the parabolic path y = x tan(theta) - g x^2 / (2 u^2 cos^2 theta). For launch and landing on the same horizontal level: T = 2u sin(theta)/g, H = u^2 sin^2(theta)/(2g), and R = u^2 sin(2theta)/g. Maximum range R_max = u^2/g occurs at theta = 45 deg, and complementary angles theta and (90 deg - theta) give equal ranges.\n\n3. Relative Velocity & River/Rain Problems:\nVelocity of A relative to B is v_AB = v_A - v_B. For crossing a river of width w with boat speed v_br (relative to water) and stream speed v_s: shortest time requires heading perpendicular to bank (t_min = w / v_br, with downstream drift x = v_s * w / v_br); shortest path (zero drift) requires heading upstream at sin(alpha) = v_s / v_br (when v_br >= v_s).`,
            formulas: `Components: u_x = u cos(theta), u_y = u sin(theta)  |  v_x(t) = u cos(theta), v_y(t) = u sin(theta) - gt\nPositions:  x(t) = u cos(theta) * t  |  y(t) = u sin(theta) * t - (1/2) g t^2\nFlight & Extremes (same level): T = (2u sin theta)/g  |  H = (u^2 sin^2 theta)/(2g)  |  R = (u^2 sin 2theta)/g\nTrajectory: y = x tan(theta) - (g x^2) / (2 u^2 cos^2 theta)\nRelative Velocity: v_AB = v_A - v_B  |  t_min_cross = w / v_br  |  sin(alpha_no_drift) = v_s / v_br`,
            shortNotes: `=== Worked Problem 1: Level-Ground Projectile Range, Height & Flight Time ===\nPrinciple Used: Independence of orthogonal horizontal and vertical motions under uniform gravity.\nGiven: Launch speed u = 40 m/s, angle theta = 30 deg above horizontal, g = 10 m/s^2, level ground.\nSolution:\n  Step 1: Resolve initial velocity: u_x = 40 cos(30 deg) = 20*sqrt(3) m/s, u_y = 40 sin(30 deg) = 20 m/s.\n  Step 2: Time of flight from vertical return to y = 0: T = 2 u_y / g = 2(20)/10 = 4.0 s.\n  Step 3: Maximum height where v_y = 0: H = u_y^2 / (2g) = 20^2 / (2 * 10) = 20.0 m.\n  Step 4: Horizontal range: R = u_x * T = 20*sqrt(3) * 4 = 80*sqrt(3) m (~138.56 m).\nAnswer: T = 4.0 s, H = 20.0 m, R = 80*sqrt(3) m (~138.56 m).\n\n=== Worked Problem 2: Relative Velocity & Shortest-Time River Crossing ===\nPrinciple Used: Vector subtraction v_AB = v_A - v_B and axis-wise crossing time t = w / v_perp.\nGiven: River width w = 600 m, boat speed relative to water v_br = 5 m/s, river flow v_s = 3 m/s.\nSolution:\n  Step 1: To cross in minimum time, steer perpendicular to the bank so v_perp = v_br = 5 m/s.\n  Step 2: Minimum crossing time: t_min = w / v_perp = 600 / 5 = 120 s (2.0 minutes).\n  Step 3: Downstream drift caused by stream: drift = v_s * t_min = 3 * 120 = 360 m.\nAnswer: Minimum time = 120 s; downstream drift = 360 m.`,
          },
          {
            title: 'Newton’s Laws, Friction & Circular Dynamics',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 75,
            theory: `1. Newton Laws of Motion & Reference Frames:\nFirst Law (inertia) defines inertial frames; Second Law states F_net = dp/dt, reducing to F_net = m a for constant mass in an inertial frame. In a frame accelerating with a_frame, apply a pseudo force F_pseudo = -m a_frame alongside real forces. Third Law states action-reaction pairs act on different bodies, are equal in magnitude, opposite in direction, and of the same nature.\n\n2. Static vs. Kinetic Friction & Banking of Roads:\nStatic friction f_s opposes impending relative motion and satisfies 0 <= f_s <= mu_s N. Once sliding occurs, kinetic friction has constant magnitude f_k = mu_k N opposing relative slip. On a banked road of angle theta and radius R, normal force and friction supply centripetal force mv^2/R; without friction, ideal speed is tan(theta) = v^2/(Rg), and with friction, maximum safe speed is v_max = sqrt[Rg(mu_s + tan theta)/(1 - mu_s tan theta)].\n\n3. Uniform & Non-Uniform Circular Motion:\nIn circular motion of radius r, radial (centripetal) acceleration a_c = v^2/r = omega^2 r changes direction toward the center, while tangential acceleration a_t = dv/dt = r alpha changes speed. Total acceleration magnitude is a = sqrt(a_c^2 + a_t^2).`,
            formulas: `Newton Second Law: F_net = dp/dt  |  F_net = m a (const m, inertial)  |  F_pseudo = -m a_frame\nFriction: f_s <= mu_s N  |  f_s(max) = mu_s N  |  f_k = mu_k N  |  tan(angle_repose) = mu_s\nCircular Dynamics: a_c = v^2/r = omega^2 r  |  a_t = dv/dt = r alpha  |  F_c = m v^2/r\nBanked Road: tan(theta_ideal) = v^2/(Rg)  |  v_max = sqrt[Rg(mu_s + tan theta)/(1 - mu_s tan theta)]`,
            shortNotes: `=== Worked Problem 1: Block on Rough Incline With Impending Slip ===\nPrinciple Used: Static equilibrium (F_net = 0) along and perpendicular to an inclined plane with limiting friction.\nGiven: Block mass m = 10 kg on incline at theta = 37 deg (sin 37 deg = 0.6, cos 37 deg = 0.8), mu_s = 0.5, g = 10 m/s^2.\nSolution:\n  Step 1: Resolve gravity: parallel downhill component mg sin(37 deg) = 10(10)(0.6) = 60 N; normal force N = mg cos(37 deg) = 10(10)(0.8) = 80 N.\n  Step 2: Maximum static friction: f_max = mu_s * N = 0.5 * 80 = 40 N (directed uphill if block tends to slide down).\n  Step 3: Since 60 N > 40 N, block tends to slip down; net downhill force if held by friction alone would be 60 - 40 = 20 N (so an upward applied force >= 20 N is needed to prevent sliding down).\nAnswer: Normal reaction = 80 N, max static friction = 40 N, minimum upward holding force = 20 N.\n\n=== Worked Problem 2: Speed & Acceleration in Non-Uniform Circular Motion ===\nPrinciple Used: Decomposition of total acceleration into perpendicular radial (centripetal) and tangential components.\nGiven: Particle moves in circle of radius r = 2.0 m with speed v(t) = 3t m/s; find total acceleration at t = 2.0 s.\nSolution:\n  Step 1: At t = 2.0 s, speed is v = 3(2.0) = 6.0 m/s.\n  Step 2: Centripetal acceleration: a_c = v^2 / r = 6.0^2 / 2.0 = 36 / 2 = 18.0 m/s^2 toward center.\n  Step 3: Tangential acceleration: a_t = dv/dt = 3.0 m/s^2 along tangent.\n  Step 4: Total acceleration magnitude: |a| = sqrt(a_c^2 + a_t^2) = sqrt(18^2 + 3^2) = sqrt(333) ~ 18.25 m/s^2.\nAnswer: |a| = sqrt(333) m/s^2 (~18.25 m/s^2).`,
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
            theory: `W_all=Delta K always; mechanical energy conserved if W_nc=0. Linear momentum conserved when F_ext=0.`,
            formulas: `W_all=Delta K | E=K+U (W_nc=0) | p_i=p_f (F_ext=0)`,
            shortNotes: `P1\nPrinciple: 1D momentum conservation\nGiven: m1=2kg at 6m/s + m2=4kg at rest, stick\nSteps: 6v=12 => v=2 m/s -> loss=24 J\nAnswer: v=2 m/s, loss=24 J`,
          },
          {
            title: 'Moment of Inertia & Rolling Motion',
            difficulty: Difficulty.HARD,
            estimatedMinutes: 90,
            theory: `Parallel axis I=I_cm+Md^2; pure rolling v_cm=omega R; K_tot=0.5 M v_cm^2 + 0.5 I_cm omega^2.`,
            formulas: `I=I_cm+Md^2 | v_cm=omega R | a_cm=g sin(th)/(1+I_cm/(MR^2))`,
            shortNotes: `P1\nPrinciple: Rolling incline accel\nGiven: Cylinder I_cm=0.5MR^2, th=30 deg, g=10\nSteps: a=5/(1+0.5)=3.33 m/s^2\nAnswer: 3.33 m/s^2`,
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
            theory: `Gauss oint E.dA=q_enc/eps0; E=-grad V. Parallel cap C0=eps0 A/d, dielectric C=kappa C0, U=0.5 CV^2.`,
            formulas: `oint E.dA=q_enc/eps0 | C0=eps0 A/d | C=kappa C0 | U=0.5 CV^2`,
            shortNotes: `P1\nPrinciple: Isolated dielectric cap\nGiven: C0=6uF, V0=100V, kappa=3, open\nSteps: Q=600uC -> C=18uF -> V=33.33V -> U=0.01J\nAnswer: C=18uF, V=33.33V, U=0.01J`,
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
            theory: `Photoelectric K_max=h(nu-nu_0)=e V_stop, work function phi_0=h nu_0. Line spectra 1/lam=R_H(1/n1^2-1/n2^2).`,
            formulas: `K_max=h(nu-nu_0)=e V_stop | phi_0=h nu_0 | 1/lam=R_H(1/n1^2-1/n2^2)`,
            shortNotes: `P1\nPrinciple: Stopping potential\nGiven: phi_0=2.0 eV, E=3.2 eV\nSteps: K_max=1.2 eV => V_stop=1.2 V\nAnswer: 1.2 V`,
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
            theory: `Entropy dS_rev=dq_rev/T; Delta G=Delta H-T Delta S (<0 spontaneous at const T,P); Kp=Kc(RT)^(Delta n_g).`,
            formulas: `Delta G=Delta H-T Delta S | Kp=Kc(RT)^(Delta n_g) | Delta G_0=-RT ln K`,
            shortNotes: `P1\nPrinciple: Gibbs free energy\nGiven: dH=-100kJ, dS=-200J/K, T=300K\nSteps: dG=-100-300(-0.2)=-40kJ < 0 (spontaneous)\nAnswer: Spontaneous (-40 kJ)`,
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
            theory: `Steric no. (sigma+lp) gives sp(2), sp2(3), sp3(4), sp3d(5), sp3d2(6); lp-lp>lp-bp>bp-bp; CFT splits d into t2g and eg.`,
            formulas: `SN=sigma+lp | Delta_t~(4/9)Delta_o`,
            shortNotes: `P1\nPrinciple: Hybridization of NH3\nGiven: 3 sigma + 1 lp on N\nSteps: SN=4 => sp3, trigonal pyramidal\nAnswer: sp3, pyramidal`,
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
            theory: `Nucleophilic addition to C=O: aldehydes > ketones; alpha-H gives aldol; non-enolizable aldehydes give Cannizzaro.`,
            formulas: `Reactivity: HCHO>RCHO>R2CO | Aldol (alpha-H) | Cannizzaro (no alpha-H)`,
            shortNotes: `P1\nPrinciple: Aldol vs Cannizzaro\nGiven: CH3CHO vs HCHO in conc. OH-\nSteps: CH3CHO has alpha-H -> aldol; HCHO has none -> Cannizzaro\nAnswer: CH3CHO: Aldol, HCHO: Cannizzaro`,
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
            theory: `Continuous at a if LHL=RHL=f(a). f_prime>0 increasing, f_prime<0 decreasing, f_double_prime>0 local min.`,
            formulas: `f_prime(c)=0 | f_double_prime(c)>0 => local min`,
            shortNotes: `P1\nPrinciple: Local extremum\nGiven: f(x)=x^2-6x+5\nSteps: f_prime=2x-6=0 => x=3; f_double_prime=2>0 => min -4\nAnswer: Min -4 at x=3`,
          },
          {
            title: 'Definite Integrals & Differential Equations',
            difficulty: Difficulty.HARD,
            estimatedMinutes: 85,
            theory: `int_a^b f(x)dx=F(b)-F(a); even f: int_{-a}^a = 2 int_0^a, odd f: 0. Separable dy/dx=g(x)h(y).`,
            formulas: `int_{-a}^a even = 2 int_0^a | ln|y|=x+C`,
            shortNotes: `P1\nPrinciple: Odd integral & separable ODE\nGiven: int_{-2}^2 x^3 dx and dy/dx=2x\nSteps: x^3 odd -> 0; y=x^2+C\nAnswer: 0 and y=x^2+C`,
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
            theory: `Cramer x_i=det(A_i)/det(A) when det(A)!=0. Line r=a+lam d.`,
            formulas: `x_i=det(A_i)/det(A) | r=a+lam d`,
            shortNotes: `P1\nPrinciple: 2x2 linear system\nGiven: x+y=5, 2x-y=1\nSteps: det(A)=-3, det(Ax)=-6 => x=2, y=3\nAnswer: x=2, y=3`,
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
            theory: `Check differences/ratios/squares/letter shifts; successive changes multiply by (1+-r/100).`,
            formulas: `Net factor=(1+r1/100)(1+r2/100)`,
            shortNotes: `P1\nPrinciple: Successive change\nGiven: +20% then -20% on 100\nSteps: 100*1.2*0.8=96 => net -4%\nAnswer: 96 (-4%)`,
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
            theory: `Verb agrees with head noun (ignore along with/as well as); either/neither...or/nor agrees with nearer subject.`,
            formulas: `Head noun -> verb | Either/Neither A or/nor B -> B`,
            shortNotes: `P1\nPrinciple: Agreement rule\nGiven: Neither teacher nor students ___ absent\nSteps: Students plural -> were\nAnswer: were`,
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
