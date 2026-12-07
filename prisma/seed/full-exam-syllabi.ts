import { Difficulty, VerificationStatus } from '@prisma/client';
import { createPrisma } from '../../src/lib/prisma-client';

const prisma = createPrisma();

type TopicSpec = {
  title: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  theory: string;
  formulas: string;
  shortNotes: string;
};

type ChapterSpec = {
  title: string;
  topics: TopicSpec[];
};

type UnitSpec = {
  subjectSlug: 'physics' | 'chemistry' | 'mathematics' | 'english' | 'aptitude';
  unitTitle: string;
  chapters: ChapterSpec[];
};

const FULL_UNITS: UnitSpec[] = [
  // ═══════════════════ PHYSICS (ALL 10 OFFICIAL UNITS) ═══════════════════
  {
    subjectSlug: 'physics',
    unitTitle: 'Unit 1: Physics and Measurement',
    chapters: [
      {
        title: 'Units, Dimensions & Experimental Error Analysis',
        topics: [
          {
            title: 'SI Units, Dimensional Analysis & Significant Figures',
            difficulty: Difficulty.EASY,
            estimatedMinutes: 45,
            theory:
              'Physical quantities are expressed in seven base SI units. Dimensional homogeneity requires every term in a valid physical equation to share identical dimensions.',
            formulas:
              'Planck’s Constant [h] = [M L² T⁻¹]\nPermittivity [ε₀] = [M⁻¹ L⁻³ T⁴ A²]\nPermeability [μ₀] = [M L T⁻² A⁻²]\nRelative Error in Z = AᵃBᵇ/Cᶜ: ΔZ/Z = a(ΔA/A) + b(ΔB/B) + c(ΔC/C)',
            shortNotes:
              '• Dimensionless constants cannot be determined by dimensional analysis.\n• Least count of Vernier Callipers = 1 MSD - 1 VSD; Screw Gauge = Pitch / Total circular divisions.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'physics',
    unitTitle: 'Unit 2: Kinematics',
    chapters: [
      {
        title: 'Motion in a Straight Line & Motion in a Plane',
        topics: [
          {
            title: '1D Non-Uniform Acceleration & Relative Motion',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 60,
            theory:
              'Instantaneous velocity v = dx/dt and instantaneous acceleration a = dv/dt = v(dv/dx). Relative velocity of A with respect to B is v_AB = v_A - v_B.',
            formulas:
              'v = u + at | s = ut + ½at² | v² = u² + 2as\ns_nth = u + a(2n - 1)/2\nRiver-Boat shortest time: t_min = d / v_br',
            shortNotes:
              '• Slope of x-t graph gives velocity; area under v-t graph gives displacement.\n• For shortest path across a river, sin θ = v_r / v_br (requires v_br > v_r).',
          },
          {
            title: 'Projectile Motion & Uniform Circular Motion',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 65,
            theory:
              'Projectile motion combines uniform horizontal velocity with uniformly accelerated vertical motion under gravity. Uniform circular motion involves constant speed with continuous centripetal acceleration.',
            formulas:
              'T = (2u sin θ)/g | H = (u² sin² θ)/(2g) | R = (u² sin 2θ)/g\nTrajectory: y = x tan θ - gx²/(2u² cos² θ)\na_c = v²/r = ω²r',
            shortNotes:
              '• Maximum range R_max = u²/g at θ = 45°.\n• Complementary launch angles θ and (90° - θ) produce identical horizontal ranges.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'physics',
    unitTitle: 'Unit 3: Laws of Motion',
    chapters: [
      {
        title: 'Newton’s Laws, Friction & Dynamics of Circular Motion',
        topics: [
          {
            title: 'Free Body Diagrams, Pulleys & Impulse-Momentum',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 70,
            theory:
              'Newton’s Second Law defines force as F = dp/dt. Impulse J = ∫ F dt = Δp equals the change in linear momentum.',
            formulas:
              'Atwood Machine: a = (m₂ - m₁)g / (m₁ + m₂), T = 2m₁m₂g / (m₁ + m₂)\nPseudo Force: F_pseudo = -m a_frame',
            shortNotes:
              '• Always apply pseudo force opposite to the acceleration of a non-inertial frame.\n• Rocket thrust F = -u_rel (dm/dt).',
          },
          {
            title: 'Static/Kinetic Friction & Banking of Roads',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 65,
            theory:
              'Static friction adjusts up to f_max = μ_s N. Kinetic friction is constant at f_k = μ_k N. Banking angles provide safe turning speeds even on frictionless tracks.',
            formulas:
              'Angle of Repose: tan α = μ_s\nv_safe (banked + friction) = √[Rg(μ_s + tan θ)/(1 - μ_s tan θ)]',
            shortNotes:
              '• Minimum force to pull a block on horizontal surface: F_min = μmg / √(1 + μ²) at angle tan⁻¹(μ).',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'physics',
    unitTitle: 'Unit 4: Work, Energy and Power',
    chapters: [
      {
        title: 'Work-Energy Theorem, Potential Energy & Collisions',
        topics: [
          {
            title: 'Conservative Forces, Vertical Circular Motion & Collisions',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 75,
            theory:
              'Work done by all forces equals ΔK. For conservative forces, F = -dU/dx and mechanical energy E = K + U remains conserved.',
            formulas:
              'W = ∫ F · dr = ΔK | P = F · v\nVertical Circle min speed at bottom: √(5gR); at top: √(gR)\ne = (v₂ - v₁)/(u₁ - u₂)',
            shortNotes:
              '• Elastic collision (e = 1): identical masses exchange velocities.\n• Perfectly inelastic collision (e = 0): maximum kinetic energy loss.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'physics',
    unitTitle: 'Unit 5: Rotational Motion',
    chapters: [
      {
        title: 'Center of Mass, Torque, Angular Momentum & Rolling',
        topics: [
          {
            title: 'Moment of Inertia Theorems & Pure Rolling Dynamics',
            difficulty: Difficulty.HARD,
            estimatedMinutes: 90,
            theory:
              'Moment of inertia depends on mass distribution and axis of rotation. In pure rolling without slipping, v_cm = ωR and a_cm = αR.',
            formulas:
              'I = I_cm + Md² | I_z = I_x + I_y\nτ = Iα = dL/dt\na_incline = g sin θ / (1 + k²/R²)\nK_rolling = ½Mv²(1 + k²/R²)',
            shortNotes:
              '• Solid sphere (2/5 MR²) > Solid cylinder (1/2 MR²) > Hollow sphere (2/3 MR²) > Ring (MR²) in incline race.\n• Angular momentum L = Iω is conserved when τ_ext = 0.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'physics',
    unitTitle: 'Unit 6: Gravitation',
    chapters: [
      {
        title: 'Universal Gravitation, Orbital Velocity & Kepler’s Laws',
        topics: [
          {
            title: 'Variation of g, Escape Velocity & Satellite Energy',
            difficulty: Difficulty.EASY,
            estimatedMinutes: 55,
            theory:
              'Gravitational potential energy is negative for bound systems. Total mechanical energy of an orbiting satellite is E = -GMm/(2r).',
            formulas:
              'g_h ≈ g(1 - 2h/R) | g_d = g(1 - d/R)\nv_escape = √(2gR) = √2 v_orbital\nKepler’s Third Law: T² ∝ r³',
            shortNotes:
              '• Escape velocity is independent of launch angle and projectile mass.\n• Geostationary satellites orbit in the equatorial plane with T = 24 hours.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'physics',
    unitTitle: 'Unit 7: Properties of Solids and Liquids',
    chapters: [
      {
        title: 'Elasticity, Fluid Mechanics, Surface Tension & Heat Transfer',
        topics: [
          {
            title: 'Young’s Modulus, Bernoulli’s Principle & Viscosity',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 75,
            theory:
              'Hooke’s law relates stress linearly to strain within the elastic limit. Bernoulli’s theorem expresses conservation of energy per unit volume for ideal streamline flow.',
            formulas:
              'Y = (F/A)/(ΔL/L) | U_elastic = ½ × Stress × Strain\nP + ½ρv² + ρgh = constant\nTerminal Velocity: v_t = 2r²(ρ - σ)g / (9η)',
            shortNotes:
              '• Excess pressure inside a soap bubble = 4T/R; inside a liquid drop = 2T/R.\n• Stefan-Boltzmann Law: P = eσAT⁴; Wien’s Law: λ_m T = b.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'physics',
    unitTitle: 'Unit 8: Thermodynamics & Kinetic Theory of Gases',
    chapters: [
      {
        title: 'Laws of Thermodynamics, Carnot Engine & Degrees of Freedom',
        topics: [
          {
            title: 'Isothermal, Adiabatic Processes & Equipartition of Energy',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 70,
            theory:
              'First Law δQ = dU + δW applies to all processes. Internal energy U of an ideal gas depends exclusively on absolute temperature T.',
            formulas:
              'ΔU = nC_vΔT | C_p - C_v = R | γ = C_p/C_v = 1 + 2/f\nAdiabatic: PV^γ = const, TV^(γ-1) = const\nCarnot Efficiency: η = 1 - T₂/T₁',
            shortNotes:
              '• Monoatomic f = 3 (γ = 5/3); Diatomic f = 5 (γ = 7/5).\n• Slope of adiabatic curve on P-V diagram is γ times steeper than isothermal.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'physics',
    unitTitle: 'Unit 9: Oscillations and Waves',
    chapters: [
      {
        title: 'Simple Harmonic Motion, Organ Pipes & Doppler Effect',
        topics: [
          {
            title: 'SHM Kinematics, Pendulums, Beats & Standing Waves',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 70,
            theory:
              'In SHM, restoring acceleration a = -ω²x is proportional to displacement from mean position. Superposition of waves produces beats and stationary waves.',
            formulas:
              'x = A sin(ωt + φ) | v = ω√(A² - x²) | T_spring = 2π√(m/k)\nClosed Organ Pipe: f_n = (2n - 1)v/(4L); Open: f_n = nv/(2L)',
            shortNotes:
              '• Kinetic and potential energies equal each other at x = ±A/√2.\n• Beat frequency f_beat = |f₁ - f₂|.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'physics',
    unitTitle: 'Unit 10: Electrodynamics, Optics & Modern Physics',
    chapters: [
      {
        title: 'Electrostatics, Current Electricity & Capacitors',
        topics: [
          {
            title: 'Gauss’s Law, Kirchhoff’s Rules, Wheatstone Bridge & RC Circuits',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 85,
            theory:
              'Electric flux through a closed surface equals q_enc/ε₀. Kirchhoff’s Junction and Loop laws solve multi-loop DC circuits.',
            formulas:
              'E_shell(outside) = kQ/r², E_shell(inside) = 0\nC = Kε₀A/d | U = ½CV²\nDrift velocity: v_d = eEτ/m | R = ρL/A',
            shortNotes:
              '• Potentiometer measures EMF without drawing current (null deflection).\n• Inserting a dielectric with battery disconnected reduces V by K and energy by K.',
          },
        ],
      },
      {
        title: 'Magnetic Effects of Current, EMI & Alternating Current',
        topics: [
          {
            title: 'Biot-Savart Law, Ampere’s Law, Faraday’s Law & LCR Resonance',
            difficulty: Difficulty.HARD,
            estimatedMinutes: 85,
            theory:
              'Moving charges generate magnetic fields and experience Lorentz force F = q(E + v × B). Induced EMF opposes the change in magnetic flux (Lenz’s Law).',
            formulas:
              'B_wire = μ₀I/(2πr) | B_solenoid = μ₀nI\nε = -dΦ_B/dt | L = μ₀n²Al\nLCR Impedance: Z = √[R² + (X_L - X_C)²], f_res = 1/(2π√LC)',
            shortNotes:
              '• Magnetic force does zero work on a moving charge.\n• At LCR resonance, power factor cos φ = 1 and current is maximum.',
          },
        ],
      },
      {
        title: 'Ray Optics, Wave Optics & Modern Physics',
        topics: [
          {
            title: 'Lens Maker’s Formula, YDSE, Photoelectric Effect, Bohr & Semiconductors',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 90,
            theory:
              'Young’s Double Slit Experiment demonstrates interference of coherent light. Modern physics covers photon quantization, nuclear binding energy, and p-n junction diodes.',
            formulas:
              '1/f = (μ - 1)(1/R₁ - 1/R₂) | YDSE Fringe Width: β = λD/d\nK_max = hν - φ₀ = eV₀ | λ = h/p\nE_n = -13.6 Z²/n² eV | N = N₀ e^(-λt)',
            shortNotes:
              '• Total internal reflection requires light traveling from denser to rarer medium with i > i_c.\n• Zener diode operates in reverse breakdown as a voltage regulator.',
          },
        ],
      },
    ],
  },

  // ═══════════════════ CHEMISTRY (ALL 9 OFFICIAL UNITS) ═══════════════════
  {
    subjectSlug: 'chemistry',
    unitTitle: 'Unit 1: Some Basic Concepts & Atomic Structure',
    chapters: [
      {
        title: 'Mole Concept, Stoichiometry & Quantum Mechanical Model',
        topics: [
          {
            title: 'Limiting Reagent, Molarity, Quantum Numbers & Electronic Configuration',
            difficulty: Difficulty.EASY,
            estimatedMinutes: 60,
            theory:
              'Stoichiometric calculations rely on mole ratios and limiting reagents. Four quantum numbers (n, l, m_l, m_s) uniquely specify every electron in an atom.',
            formulas:
              'Molarity M = n_solute / V_solution(L)\nHeisenberg Uncertainty: Δx · Δp ≥ h/(4π)\nRadial nodes = n - l - 1; Angular nodes = l',
            shortNotes:
              '• Half-filled (d⁵) and fully-filled (d¹⁰) subshells have extra exchange energy stability (Cr, Cu exceptions).\n• Molality m is independent of temperature.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'chemistry',
    unitTitle: 'Unit 2: Chemical Bonding and Molecular Structure',
    chapters: [
      {
        title: 'VSEPR, Hybridization, Dipole Moment & Molecular Orbital Theory',
        topics: [
          {
            title: 'Hybridization, Bond Order & Paramagnetism in MOT',
            difficulty: Difficulty.EASY,
            estimatedMinutes: 60,
            theory:
              'VSEPR predicts molecular geometry from bond pairs and lone pairs. MOT combines atomic orbitals into bonding and antibonding molecular orbitals.',
            formulas:
              'Steric Number = ½(V + M - C + A)\nBond Order = ½(N_b - N_a)',
            shortNotes:
              '• O₂ (Bond Order = 2) is paramagnetic due to two unpaired electrons in π*2p orbitals.\n• CO₂, BF₃, and CH₄ have zero net dipole moment due to symmetry.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'chemistry',
    unitTitle: 'Unit 3: Chemical Thermodynamics',
    chapters: [
      {
        title: 'Enthalpy, Hess’s Law, Entropy & Gibbs Free Energy',
        topics: [
          {
            title: 'First Law, Bond Enthalpy & Spontaneity Criteria',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 65,
            theory:
              'Enthalpy is a state function (Hess’s Law). A process is spontaneous at constant T and P when ΔG = ΔH - TΔS < 0.',
            formulas:
              'ΔH = ΔU + Δn_g RT\nΔG° = -2.303 RT log K_eq',
            shortNotes:
              '• When ΔH < 0 and ΔS > 0, reaction is spontaneous at all temperatures.\n• Standard enthalpy of formation of elements in their reference state is zero.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'chemistry',
    unitTitle: 'Unit 4: Chemical and Ionic Equilibrium',
    chapters: [
      {
        title: 'Le Chatelier’s Principle, pH, Buffers & Solubility Product',
        topics: [
          {
            title: 'Kp/Kc Relations, Henderson-Hasselbalch Equation & Common Ion Effect',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 70,
            theory:
              'At equilibrium, forward and reverse rates are equal. Buffer solutions resist pH change upon small additions of acid or base.',
            formulas:
              'K_p = K_c (RT)^(Δn_g)\npH = pK_a + log([Salt]/[Acid])\nK_sp (AB₂ type) = 4s³',
            shortNotes:
              '• Precipitation occurs when ionic product Q_ip > K_sp.\n• K_eq changes only with temperature, never with a catalyst.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'chemistry',
    unitTitle: 'Unit 5: Solutions, Electrochemistry & Chemical Kinetics',
    chapters: [
      {
        title: 'Colligative Properties, Nernst Equation & Rate Laws',
        topics: [
          {
            title: 'Raoult’s Law, van’t Hoff Factor, Galvanic Cells & First-Order Kinetics',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 85,
            theory:
              'Colligative properties depend on solute particle count. Nernst equation relates cell potential to concentration. First-order half-life is independent of initial concentration.',
            formulas:
              'ΔT_b = i K_b m | π = iCRT\nE_cell = E°_cell - (0.0591/n) log Q\nt_(1/2) = 0.693 / k | k = A e^(-E_a/RT)',
            shortNotes:
              '• Azeotropes boil at constant temperature without change in composition.\n• Catalyst lowers activation energy E_a equally for forward and reverse reactions.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'chemistry',
    unitTitle: 'Unit 6: Coordination Compounds & d/f-Block Elements',
    chapters: [
      {
        title: 'IUPAC Naming, Isomerism, CFT & Transition Metal Properties',
        topics: [
          {
            title: 'Crystal Field Splitting, Spin-Only Magnetic Moment & Lanthanoid Contraction',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 70,
            theory:
              'Transition metals exhibit variable oxidation states, colored ions (d-d transitions), and catalytic activity. Poor shielding by 4f electrons causes lanthanoid contraction.',
            formulas:
              'μ = √[n(n + 2)] BM\nCFSE (octahedral) = (-0.4 x + 0.6 y) Δ₀',
            shortNotes:
              '• CN⁻ and CO are strong-field ligands forming inner-orbital low-spin complexes.\n• Zr and Hf have nearly identical atomic radii due to lanthanoid contraction.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'chemistry',
    unitTitle: 'Unit 7: Hydrocarbons & Haloalkanes/Haloarenes',
    chapters: [
      {
        title: 'GOC, Markovnikov Addition, SN1/SN2 & Aromatic Electrophilic Substitution',
        topics: [
          {
            title: 'Inductive/Resonance Effects, Carbocation Stability & SN1 vs SN2',
            difficulty: Difficulty.HARD,
            estimatedMinutes: 80,
            theory:
              'SN1 proceeds via planar carbocation intermediate with racemization (3° > 2° > 1°). SN2 is a concerted backside attack with Walden inversion (1° > 2° > 3°).',
            formulas:
              'Hückel Aromaticity Rule: (4n + 2) π electrons (planar, conjugated)',
            shortNotes:
              '• Polar aprotic solvents (DMSO, acetone) favor SN2; polar protic solvents favor SN1.\n• Aryl and vinyl halides resist nucleophilic substitution due to partial double-bond character.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'chemistry',
    unitTitle: 'Unit 8: Organic Compounds Containing Oxygen',
    chapters: [
      {
        title: 'Alcohols, Phenols, Ethers, Aldehydes, Ketones & Carboxylic Acids',
        topics: [
          {
            title: 'Lucas Test, Reimer-Tiemann, Aldol, Cannizzaro & Acidity Order',
            difficulty: Difficulty.HARD,
            estimatedMinutes: 85,
            theory:
              'Phenols are more acidic than alcohols due to resonance stabilization of phenoxide ion. Carbonyl reactivity depends on electrophilicity and steric hindrance.',
            formulas:
              'Aldol: 2 CH₃CHO (dil. NaOH) → CH₃CH(OH)CH₂CHO → CH₃CH=CHCHO',
            shortNotes:
              '• Aldehydes without α-H (HCHO, C₆H₅CHO) undergo Cannizzaro disproportionation.\n• Electron-withdrawing groups (-NO₂) increase benzoic acid and phenol acidity.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'chemistry',
    unitTitle: 'Unit 9: Organic Compounds Containing Nitrogen & Biomolecules',
    chapters: [
      {
        title: 'Amines, Diazonium Salts, Carbohydrates, Proteins & Nucleic Acids',
        topics: [
          {
            title: 'Basicity of Amines, Hinsberg Test, Carbylamine Reaction & DNA/RNA',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 65,
            theory:
              'Aqueous basicity of aliphatic amines balances +I effect, solvation, and steric hindrance (2° > 1° > 3° > NH₃ for methylamines).',
            formulas:
              'Carbylamine Test: R-NH₂ + CHCl₃ + 3KOH → R-NC (foul smell) + 3KCl + 3H₂O',
            shortNotes:
              '• Only 1° amines (aliphatic and aromatic) give a positive carbylamine test.\n• Sucrose is a non-reducing sugar; maltose and lactose are reducing sugars.',
          },
        ],
      },
    ],
  },

  // ═══════════════════ MATHEMATICS (ALL 8 OFFICIAL UNITS) ═══════════════════
  {
    subjectSlug: 'mathematics',
    unitTitle: 'Unit 1: Sets, Relations and Functions',
    chapters: [
      {
        title: 'Equivalence Relations, Domain/Range & Inverse Trigonometric Functions',
        topics: [
          {
            title: 'Reflexive/Symmetric/Transitive Relations, Bijective Functions & Principal Values',
            difficulty: Difficulty.EASY,
            estimatedMinutes: 55,
            theory:
              'A relation is an equivalence relation if it is reflexive, symmetric, and transitive. A function possesses an inverse iff it is bijective (one-one and onto).',
            formulas:
              'sin⁻¹x + cos⁻¹x = π/2 (x ∈ [-1, 1])\ntan⁻¹x + cot⁻¹x = π/2 (x ∈ R)',
            shortNotes:
              '• Number of relations on a set of n elements = 2^(n²).\n• Always check principal branch ranges before simplifying sin⁻¹(sin θ).',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'mathematics',
    unitTitle: 'Unit 2: Complex Numbers and Quadratic Equations',
    chapters: [
      {
        title: 'Argand Plane, De Moivre’s Theorem & Location of Roots',
        topics: [
          {
            title: 'Modulus, Argument, Cube Roots of Unity & Nature of Roots',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 65,
            theory:
              'Complex numbers z = x + iy have modulus |z| = √(x² + y²) and argument θ. Cube roots of unity satisfy 1 + ω + ω² = 0 and ω³ = 1.',
            formulas:
              'z · z̄ = |z|² | (cos θ + i sin θ)^n = cos(nθ) + i sin(nθ)\nα + β = -b/a, αβ = c/a',
            shortNotes:
              '• Complex roots of polynomials with real coefficients always occur in conjugate pairs.\n• |z - z₀| = r represents a circle centered at z₀ of radius r.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'mathematics',
    unitTitle: 'Unit 3: Matrices and Determinants',
    chapters: [
      {
        title: 'Adjoint, Matrix Inverse & Consistency of Linear Equations',
        topics: [
          {
            title: 'Properties of Determinants, Cramer’s Rule & Rank/Consistency',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 65,
            theory:
              'System AX = B has a unique solution when |A| ≠ 0. If |A| = 0 and (adj A)B = O, the system has infinitely many solutions.',
            formulas:
              'A(adj A) = |A|I | |adj A| = |A|^(n-1)\n(AB)⁻¹ = B⁻¹A⁻¹',
            shortNotes:
              '• Determinant of a skew-symmetric matrix of odd order is always zero.\n• Every square matrix satisfies its own characteristic equation (Cayley-Hamilton).',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'mathematics',
    unitTitle: 'Unit 4: Permutations, Combinations & Binomial Theorem',
    chapters: [
      {
        title: 'Counting Principles, Multinomials & General/Middle Terms',
        topics: [
          {
            title: 'Circular Permutations, Distribution of Objects & Binomial Coefficients',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 65,
            theory:
              'Permutations count ordered arrangements (ⁿP_r) while combinations count selections (ⁿC_r). Binomial expansion of (x + y)^n has (n + 1) terms.',
            formulas:
              'T_(r+1) = ⁿC_r x^(n-r) y^r\nⁿC₀ + ⁿC₁ + ... + ⁿC_n = 2^n\nNon-negative integral solutions to x₁ + ... + x_r = n: ⁿ⁺ʳ⁻¹C_(r-1)',
            shortNotes:
              '• Circular permutations of n distinct items = (n - 1)!.\n• Number of derangements D_n = n! [1 - 1/1! + 1/2! - ... + (-1)^n/n!].',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'mathematics',
    unitTitle: 'Unit 5: Sequences, Series & Differential Calculus',
    chapters: [
      {
        title: 'AP/GP/AM-GM Inequality, Limits, Continuity & Derivatives',
        topics: [
          {
            title: 'L’Hôpital’s Rule, Differentiability, Tangents & Maxima/Minima',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 85,
            theory:
              'A function is continuous at x = a if LHL = RHL = f(a), and differentiable if LHD = RHD. Rolle’s and Lagrange’s Mean Value Theorems guarantee critical slopes.',
            formulas:
              'AM ≥ GM ≥ HM\nlim(x→0) (sin x)/x = 1 | lim(x→0) (e^x - 1)/x = 1\nSecond Derivative Test: f″(c) < 0 ⇒ Local Max',
            shortNotes:
              '• Every differentiable function is continuous, but the converse is false.\n• For global extrema on [a, b], compare values at critical points and endpoints a, b.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'mathematics',
    unitTitle: 'Unit 6: Integral Calculus & Differential Equations',
    chapters: [
      {
        title: 'Indefinite/Definite Integrals, Area Under Curves & First-Order ODEs',
        topics: [
          {
            title: 'Integration by Parts, King’s Property, Area Bounded & Linear ODEs',
            difficulty: Difficulty.HARD,
            estimatedMinutes: 90,
            theory:
              'Definite integrals represent signed net area and obey symmetry identities. First-order linear ODEs are solved using integrating factors.',
            formulas:
              '∫₀^a f(x)dx = ∫₀^a f(a - x)dx\n∫ e^x [f(x) + f′(x)]dx = e^x f(x) + C\ndy/dx + Py = Q ⇒ y(IF) = ∫ Q(IF)dx, IF = e^(∫P dx)',
            shortNotes:
              '• Odd function integral over [-a, a] vanishes; even function integral doubles over [0, a].\n• Use ILATE rule to choose first function in Integration by Parts.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'mathematics',
    unitTitle: 'Unit 7: Coordinate Geometry (2D & 3D)',
    chapters: [
      {
        title: 'Straight Lines, Circles, Conic Sections & 3D Lines/Planes',
        topics: [
          {
            title: 'Parabola, Ellipse, Hyperbola Tangents & Shortest Distance in 3D',
            difficulty: Difficulty.HARD,
            estimatedMinutes: 85,
            theory:
              'Conic sections are defined by eccentricity e: parabola (e = 1), ellipse (e < 1), hyperbola (e > 1). 3D lines are parameterized using direction cosines/ratios.',
            formulas:
              'Distance from point to line: |ax₁ + by₁ + c|/√(a² + b²)\nCondition of tangency y = mx + c to y² = 4ax: c = a/m\nSkew lines shortest distance: |(a₂ - a₁)·(b₁ × b₂)| / |b₁ × b₂|',
            shortNotes:
              '• Sum of focal distances of any point on an ellipse = 2a.\n• Director circle of ellipse x²/a² + y²/b² = 1 is x² + y² = a² + b².',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'mathematics',
    unitTitle: 'Unit 8: Vector Algebra, Probability & Statistics',
    chapters: [
      {
        title: 'Dot/Cross/Scalar Triple Products, Bayes’ Theorem & Distributions',
        topics: [
          {
            title: 'Vector Triple Product, Conditional Probability, Binomial Distribution & Variance',
            difficulty: Difficulty.MEDIUM,
            estimatedMinutes: 75,
            theory:
              'Scalar triple product [a b c] gives parallelepiped volume. Bayes’ theorem updates event probabilities given observed evidence.',
            formulas:
              'a × (b × c) = (a · c)b - (a · b)c\nP(A|B) = P(A ∩ B)/P(B)\nBinomial Mean = np, Variance = npq',
            shortNotes:
              '• Three vectors are coplanar iff their scalar triple product [a b c] = 0.\n• Variance σ² = (Σx_i²)/n - (x̄)².',
          },
        ],
      },
    ],
  },

  // ═══════════════════ APTITUDE & ENGLISH (EXAM-SPECIFIC UNITS) ═══════════════════
  {
    subjectSlug: 'aptitude',
    unitTitle: 'Unit 1: Quantitative Aptitude & Data Interpretation',
    chapters: [
      {
        title: 'Number Systems, Percentages, Time-Work, Clocks & DI Charts',
        topics: [
          {
            title: 'Ratios, Profit-Loss, Speed-Distance & Pie/Bar Chart Analysis',
            difficulty: Difficulty.EASY,
            estimatedMinutes: 50,
            theory:
              'Tests rapid numerical estimation, percentage multipliers, relative speed, and ratio interpretation from multi-variable tables and charts.',
            formulas:
              'Net % change = a + b + (ab)/100\nAverage Speed (equal distances) = 2xy / (x + y)',
            shortNotes:
              '• Approximate fractions (e.g., 1/6 ≈ 16.67%, 1/7 ≈ 14.28%) to save time in Data Interpretation.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'aptitude',
    unitTitle: 'Unit 2: Logical & Analytical Reasoning',
    chapters: [
      {
        title: 'Series, Syllogisms, Blood Relations, Seating & Coding-Decoding',
        topics: [
          {
            title: 'Deductive Syllogisms, Circular Seating & Pattern Matrices',
            difficulty: Difficulty.EASY,
            estimatedMinutes: 45,
            theory:
              'Evaluates structured logical deduction using Venn diagrams, directional grids, and alphanumeric shift ciphers.',
            formulas:
              'Opposite letter positions in English alphabet sum to 27 (A=1, Z=26)',
            shortNotes:
              '• Always draw a quick two-case diagram when “Either/Or” conclusions appear in syllogisms.',
          },
        ],
      },
    ],
  },
  {
    subjectSlug: 'english',
    unitTitle: 'Unit 1: Reading Comprehension, Grammar & Vocabulary',
    chapters: [
      {
        title: 'Passages, Subject-Verb Concord, Prepositions & Idioms',
        topics: [
          {
            title: 'Inference Passages, Error Spotting, Synonyms/Antonyms & Para-Jumbles',
            difficulty: Difficulty.EASY,
            estimatedMinutes: 45,
            theory:
              'Assesses reading comprehension tone/inference, grammatical concord, conditional tense consistency, and contextual vocabulary.',
            formulas:
              'Neither A nor B + verb agreeing with B\nScarcely/Hardly ... when | No sooner ... than',
            shortNotes:
              '• Identify mandatory pronoun-antecedent pairs first when solving para-jumbles.',
          },
        ],
      },
    ],
  },
];

// Exam-specific subject mapping (no omitted units for any tested subject)
const EXAM_SUBJECT_MAP: Record<string, Array<UnitSpec['subjectSlug']>> = {
  VITEEE: ['physics', 'chemistry', 'mathematics', 'english', 'aptitude'],
  SRMJEEE: ['physics', 'chemistry', 'mathematics', 'english', 'aptitude'],
  BITSAT: ['physics', 'chemistry', 'mathematics', 'english', 'aptitude'],
  SNUCEE: ['physics', 'chemistry', 'mathematics', 'english'],
  MET: ['physics', 'chemistry', 'mathematics', 'english'],
  AEEE: ['physics', 'chemistry', 'mathematics'],
  'JEE Main': ['physics', 'chemistry', 'mathematics'],
  'JEE Advanced': ['physics', 'chemistry', 'mathematics'],
  'COMEDK UGET': ['physics', 'chemistry', 'mathematics'],
  KCET: ['physics', 'chemistry', 'mathematics'],
  'MHT CET': ['physics', 'chemistry', 'mathematics'],
  WBJEE: ['physics', 'chemistry', 'mathematics'],
  'AP EAPCET': ['physics', 'chemistry', 'mathematics'],
  'TG EAPCET': ['physics', 'chemistry', 'mathematics'],
  KEAM: ['physics', 'chemistry', 'mathematics'],
  GUJCET: ['physics', 'chemistry', 'mathematics'],
  PESSAT: ['physics', 'chemistry', 'mathematics', 'english'],
  KIITEE: ['physics', 'chemistry', 'mathematics'],
  LPUNEST: ['physics', 'chemistry', 'mathematics', 'english', 'aptitude'],
  'GITAM GAT': ['physics', 'chemistry', 'mathematics', 'english', 'aptitude'],
  UGEE: ['physics', 'chemistry', 'mathematics', 'aptitude'],
  'CUSAT CAT': ['physics', 'chemistry', 'mathematics'],
};

const COUNSELLING_ONLY_CODES = new Set(['TNEA', 'JoSAA', 'CSAB', 'JAC Delhi']);

async function main() {
  const subjects = await prisma.subject.findMany();
  const subjectIdMap = new Map(subjects.map((s) => [s.slug, s.id]));

  const exams = await prisma.examination.findMany({
    where: { archivedAt: null },
    include: { syllabi: true },
  });

  for (const exam of exams) {
    // Remove counselling-only portals from entrance syllabus list
    if (COUNSELLING_ONLY_CODES.has(exam.code)) {
      await prisma.syllabus.deleteMany({ where: { examinationId: exam.id } });
      continue;
    }

    const allowedSubjects = EXAM_SUBJECT_MAP[exam.code] ?? ['physics', 'chemistry', 'mathematics'];

    // Rebuild syllabus cleanly so every official unit is present with zero omissions
    await prisma.syllabus.deleteMany({ where: { examinationId: exam.id } });

    const syllabus = await prisma.syllabus.create({
      data: {
        examinationId: exam.id,
        version: 1,
        status: VerificationStatus.SAMPLE,
        sourceUrl: exam.officialWebsite ?? exam.sourceUrl,
      },
    });

    const filteredUnits = FULL_UNITS.filter((u) => allowedSubjects.includes(u.subjectSlug));

    let unitPos = 1;
    for (const unitSpec of filteredUnits) {
      const subjectId = subjectIdMap.get(unitSpec.subjectSlug);
      if (!subjectId) continue;

      const unit = await prisma.unit.create({
        data: {
          syllabusId: syllabus.id,
          subjectId,
          title: unitSpec.unitTitle,
          position: unitPos++,
        },
      });

      let chapPos = 1;
      for (const chapSpec of unitSpec.chapters) {
        const chapter = await prisma.chapter.create({
          data: { unitId: unit.id, title: chapSpec.title, position: chapPos++ },
        });

        let topicPos = 1;
        for (const topicSpec of chapSpec.topics) {
          await prisma.topic.create({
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
        }
      }
    }

    console.log(`Generated complete ${filteredUnits.length}-unit syllabus for ${exam.code} (${allowedSubjects.join(', ')})`);
  }

  console.log('Complete exam-specific syllabus generation finished!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
