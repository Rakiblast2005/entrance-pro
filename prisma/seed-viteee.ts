import "dotenv/config";
import crypto from "crypto";
import { db } from "../src/lib/db";

type TopicSeed = {
  title: string;
  question: {
    statement: string;
    options: [string, string, string, string];
    correctAnswer: "A" | "B" | "C" | "D";
    difficulty: "EASY" | "MEDIUM" | "HARD";
    explanation: string;
  };
};

type UnitSeed = {
  subjectName: string;
  subjectSlug: string;
  unitTitle: string;
  chapterTitle: string;
  topics: TopicSeed[];
};

const VITEEE_SYLLABUS_AND_QUESTIONS: UnitSeed[] = [
  // ================= PHYSICS (14 Units) =================
  {
    subjectName: "Physics",
    subjectSlug: "physics",
    unitTitle: "1. Units and Measurements",
    chapterTitle: "Units, Dimensions & Error Analysis",
    topics: [
      {
        title: "Units and Measurements",
        question: {
          statement: "If force F, velocity v, and time T are taken as fundamental units, the dimensional formula of mass is:",
          options: ["[F v^-1 T]", "[F v T^-1]", "[F v^-1 T^-1]", "[F^2 v^-1 T]"],
          correctAnswer: "A",
          difficulty: "MEDIUM",
          explanation: "Mass m = F / a = F / (v / T) = F v^-1 T.",
        },
      },
      {
        title: "Significant Figures, Least Count & Error Analysis",
        question: {
          statement: "If percentage error in measuring radius r of a sphere is 2%, the percentage error in its volume (4/3 * pi * r^3) is:",
          options: ["2%", "4%", "6%", "8%"],
          correctAnswer: "C",
          difficulty: "EASY",
          explanation: "Since V is proportional to r^3, relative error is 3 * (dr/r), giving 3 * 2% = 6%.",
        },
      },
    ],
  },
  {
    subjectName: "Physics",
    subjectSlug: "physics",
    unitTitle: "2. Kinematics and Newtonian Dynamics",
    chapterTitle: "Kinematics, Laws of Motion & Friction",
    topics: [
      {
        title: "Kinematics and Newtonian Dynamics",
        question: {
          statement: "A projectile is launched at speed u at angle theta with the horizontal. Its horizontal range is maximum when theta equals:",
          options: ["30 deg", "45 deg", "60 deg", "90 deg"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "Range R = (u^2 * sin(2*theta)) / g is maximum when sin(2*theta) = 1, i.e., theta = 45 deg.",
        },
      },
      {
        title: "Friction, Inclined Planes & Connected Bodies",
        question: {
          statement: "A block rests on an inclined plane at angle theta just about to slide. The coefficient of static friction mu_s equals:",
          options: ["sin theta", "cos theta", "tan theta", "cot theta"],
          correctAnswer: "C",
          difficulty: "EASY",
          explanation: "At impending slip on a rough incline, mg sin(theta) = mu_s * mg cos(theta), so mu_s = tan(theta).",
        },
      },
    ],
  },
  {
    subjectName: "Physics",
    subjectSlug: "physics",
    unitTitle: "3. Work, Energy, and Momentum",
    chapterTitle: "Work, Energy, Centre of Mass & Collisions",
    topics: [
      {
        title: "Work, Energy, and Momentum",
        question: {
          statement: "A body of mass m moving with velocity v collides elastically head-on with an identical stationary mass m. After collision, their velocities are:",
          options: ["0 and v", "v and 0", "v/2 and v/2", "-v and v"],
          correctAnswer: "A",
          difficulty: "EASY",
          explanation: "In a 1D elastic collision between equal masses, velocities are exchanged.",
        },
      },
      {
        title: "Centre of Mass & Elastic/Inelastic Collisions",
        question: {
          statement: "For a perfectly inelastic collision (coefficient of restitution e = 0), the two colliding bodies:",
          options: ["Separate with double speed", "Move together with a common velocity", "Conserve kinetic energy", "Reverse directions with equal speed"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "When e = 0, relative velocity of separation is zero, so the bodies stick together.",
        },
      },
    ],
  },
  {
    subjectName: "Physics",
    subjectSlug: "physics",
    unitTitle: "4. Rotational Dynamics and Gravitation",
    chapterTitle: "Rotational Motion & Gravitation",
    topics: [
      {
        title: "Rotational Dynamics and Gravitation",
        question: {
          statement: "Moment of inertia of a uniform solid sphere of mass M and radius R about a diameter is:",
          options: ["(1/2) M R^2", "(2/5) M R^2", "(2/3) M R^2", "M R^2"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "Standard moment of inertia of a solid sphere about any diameter is (2/5) M R^2.",
        },
      },
      {
        title: "Torque, Angular Momentum & Kepler's Laws",
        question: {
          statement: "According to Kepler's second law (law of areas), the line joining a planet to the Sun sweeps out equal areas in equal times due to conservation of:",
          options: ["Linear momentum", "Angular momentum", "Mechanical energy alone", "Centripetal force"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "Central gravitational torque about the Sun is zero, conserving angular momentum (dA/dt = L / 2m).",
        },
      },
    ],
  },
  {
    subjectName: "Physics",
    subjectSlug: "physics",
    unitTitle: "5. Mechanical Properties of Matter",
    chapterTitle: "Elasticity, Fluid Mechanics & Surface Tension",
    topics: [
      {
        title: "Mechanical Properties of Matter",
        question: {
          statement: "According to Bernoulli's theorem for steady incompressible non-viscous flow, an increase in fluid speed is accompanied by:",
          options: ["Increase in pressure", "Decrease in pressure", "No change in pressure", "Increase in density"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "P + (1/2)*rho*v^2 + rho*g*h = constant; higher v lowers static pressure P at constant height.",
        },
      },
      {
        title: "Elasticity, Viscosity & Surface Tension",
        question: {
          statement: "Excess pressure inside a spherical soap bubble of radius r and surface tension T is:",
          options: ["T / r", "2T / r", "4T / r", "8T / r"],
          correctAnswer: "C",
          difficulty: "MEDIUM",
          explanation: "A soap bubble has two liquid-air interfaces, so excess pressure Delta P = 4T / r.",
        },
      },
    ],
  },
  {
    subjectName: "Physics",
    subjectSlug: "physics",
    unitTitle: "6. Oscillations and Mechanical Waves",
    chapterTitle: "Simple Harmonic Motion & Mechanical Waves",
    topics: [
      {
        title: "Oscillations and Mechanical Waves",
        question: {
          statement: "If the length of a simple pendulum is quadrupled (4L), its time period T becomes:",
          options: ["T / 2", "2T", "4T", "sqrt(2) * T"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "Time period T = 2*pi*sqrt(L/g) is proportional to sqrt(L); multiplying L by 4 doubles T.",
        },
      },
      {
        title: "Standing Waves, Beats & Doppler Effect",
        question: {
          statement: "Two tuning forks sounded together produce 4 beats per second. If one has frequency 256 Hz, the possible frequency of the other is:",
          options: ["250 Hz or 262 Hz", "252 Hz or 260 Hz", "248 Hz or 264 Hz", "256 Hz only"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "Beat frequency |f1 - f2| = 4 Hz gives f2 = 256 +- 4 = 252 Hz or 260 Hz.",
        },
      },
    ],
  },
  {
    subjectName: "Physics",
    subjectSlug: "physics",
    unitTitle: "7. Thermal Physics",
    chapterTitle: "Thermometry, Kinetic Theory & Thermodynamics",
    topics: [
      {
        title: "Thermal Physics",
        question: {
          statement: "Efficiency of a Carnot engine operating between source at 600 K and sink at 300 K is:",
          options: ["25%", "50%", "66.7%", "75%"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "eta = 1 - (T_sink / T_source) = 1 - (300 / 600) = 0.5 = 50%.",
        },
      },
      {
        title: "Kinetic Theory of Gases & Laws of Thermodynamics",
        question: {
          statement: "Root-mean-square (rms) speed of gas molecules of molar mass M at absolute temperature T is proportional to:",
          options: ["T / M", "sqrt(T / M)", "sqrt(M / T)", "T^2 / M"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "v_rms = sqrt(3RT / M), so v_rms is proportional to sqrt(T / M).",
        },
      },
    ],
  },
  {
    subjectName: "Physics",
    subjectSlug: "physics",
    unitTitle: "8. Electrostatics",
    chapterTitle: "Electric Charges, Gauss Law & Capacitors",
    topics: [
      {
        title: "Electrostatics",
        question: {
          statement: "By Gauss's law, total electric flux through a closed surface enclosing net charge q in vacuum is:",
          options: ["q * epsilon_0", "q / epsilon_0", "epsilon_0 / q", "4 * pi * q / epsilon_0"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "Phi_E = q_enc / epsilon_0.",
        },
      },
      {
        title: "Capacitors, Dielectrics & Electrostatic Energy",
        question: {
          statement: "When a dielectric slab of dielectric constant K completely fills the space between plates of a charged isolated capacitor, the stored energy:",
          options: ["Increases by factor K", "Decreases by factor K", "Remains unchanged", "Increases by factor K^2"],
          correctAnswer: "B",
          difficulty: "MEDIUM",
          explanation: "For an isolated capacitor (charge Q fixed), U = Q^2 / (2C); since C becomes K*C, U becomes U / K.",
        },
      },
    ],
  },
  {
    subjectName: "Physics",
    subjectSlug: "physics",
    unitTitle: "9. Current Electricity",
    chapterTitle: "Current, Kirchhoff's Laws & Measuring Bridges",
    topics: [
      {
        title: "Current Electricity",
        question: {
          statement: "In a balanced Wheatstone bridge with arms P, Q, R, and S in cyclic order, the balance condition is:",
          options: ["P + Q = R + S", "P / Q = R / S", "P * Q = R * S", "P - R = Q - S"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "Zero galvanometer deflection occurs when P / Q = R / S.",
        },
      },
      {
        title: "Drift Velocity, Cells & Potentiometer",
        question: {
          statement: "A potentiometer is preferred over a voltmeter to measure EMF of a cell because at null deflection it draws:",
          options: ["Maximum current", "Zero current from the cell", "Constant high voltage", "Alternating current"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "At the balance point no current flows through the cell, so there is no internal resistance drop (Ir = 0).",
        },
      },
    ],
  },
  {
    subjectName: "Physics",
    subjectSlug: "physics",
    unitTitle: "10. Magnetism",
    chapterTitle: "Magnetic Fields, Forces & Magnetic Materials",
    topics: [
      {
        title: "Magnetism",
        question: {
          statement: "A charge q enters a uniform magnetic field B with velocity v perpendicular to B. The path of the charge is:",
          options: ["Straight line", "Parabola", "Circle", "Helix with increasing pitch"],
          correctAnswer: "C",
          difficulty: "EASY",
          explanation: "Magnetic Lorentz force F = q(v x B) is perpendicular to both v and B, acting as centripetal force.",
        },
      },
      {
        title: "Biot-Savart Law, Ampere's Law & Magnetic Materials",
        question: {
          statement: "For a diamagnetic material, magnetic susceptibility chi is:",
          options: ["Large and positive", "Small and positive", "Small and negative", "Zero"],
          correctAnswer: "C",
          difficulty: "EASY",
          explanation: "Diamagnetic substances weakly repel magnetic fields and have small negative susceptibility.",
        },
      },
    ],
  },
  {
    subjectName: "Physics",
    subjectSlug: "physics",
    unitTitle: "11. Electromagnetic Induction and Electromagnetic Waves",
    chapterTitle: "EMI, Alternating Current & EM Waves",
    topics: [
      {
        title: "Electromagnetic Induction and Electromagnetic Waves",
        question: {
          statement: "In a series LCR circuit at resonance, capacitive reactance X_C and inductive reactance X_L satisfy:",
          options: ["X_L = 0", "X_C = 0", "X_L = X_C", "X_L + X_C = R"],
          correctAnswer: "C",
          difficulty: "EASY",
          explanation: "At resonance, X_L = X_C so impedance is purely resistive (Z = R) and current is maximum.",
        },
      },
      {
        title: "Faraday's Law, Transformers & EM Spectrum",
        question: {
          statement: "An ideal step-up transformer has more turns in the secondary coil than the primary coil, resulting in:",
          options: ["Higher secondary voltage and lower secondary current", "Lower secondary voltage and higher secondary current", "Equal voltage and current", "DC output"],
          correctAnswer: "A",
          difficulty: "EASY",
          explanation: "For an ideal transformer, V_s / V_p = N_s / N_p = I_p / I_s.",
        },
      },
    ],
  },
  {
    subjectName: "Physics",
    subjectSlug: "physics",
    unitTitle: "12. Optics",
    chapterTitle: "Ray Optics & Wave Optics",
    topics: [
      {
        title: "Optics",
        question: {
          statement: "In Young's double-slit experiment, if the wavelength of light is doubled and slit separation is halved, fringe width beta becomes:",
          options: ["Unchanged", "2 * beta", "4 * beta", "beta / 4"],
          correctAnswer: "C",
          difficulty: "MEDIUM",
          explanation: "Fringe width beta = (lambda * D) / d; doubling lambda and halving d multiplies beta by 2 * 2 = 4.",
        },
      },
      {
        title: "Lenses, Prisms, Interference, Diffraction & Polarization",
        question: {
          statement: "Critical angle i_c for total internal reflection from a medium of refractive index n into air is given by:",
          options: ["sin(i_c) = n", "sin(i_c) = 1 / n", "tan(i_c) = 1 / n", "cos(i_c) = 1 / n"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "By Snell's law, n * sin(i_c) = 1 * sin(90 deg) = 1, so sin(i_c) = 1 / n.",
        },
      },
    ],
  },
  {
    subjectName: "Physics",
    subjectSlug: "physics",
    unitTitle: "13. Modern Physics",
    chapterTitle: "Dual Nature, Atomic Models & Nuclear Physics",
    topics: [
      {
        title: "Modern Physics",
        question: {
          statement: "The de Broglie wavelength lambda associated with a particle of momentum p is:",
          options: ["p / h", "h / p", "h * p", "h / p^2"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "de Broglie relation states lambda = h / p.",
        },
      },
      {
        title: "Photoelectric Effect, Bohr Atom & Radioactivity",
        question: {
          statement: "If the half-life of a radioactive sample is T_1/2, the fraction of undecayed nuclei remaining after 3 half-lives is:",
          options: ["1 / 3", "1 / 6", "1 / 8", "3 / 8"],
          correctAnswer: "C",
          difficulty: "EASY",
          explanation: "After n half-lives, remaining fraction is (1/2)^n = (1/2)^3 = 1 / 8.",
        },
      },
    ],
  },
  {
    subjectName: "Physics",
    subjectSlug: "physics",
    unitTitle: "14. Electronics",
    chapterTitle: "Semiconductors, Diodes & Logic Gates",
    topics: [
      {
        title: "Electronics",
        question: {
          statement: "A two-input NAND gate produces a LOW (0) output only when:",
          options: ["Both inputs are 0", "Both inputs are 1", "Any one input is 0", "Inputs are unequal"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "NAND is NOT(AND); AND gives 1 only when both inputs are 1, so NAND gives 0 only when both inputs are 1.",
        },
      },
      {
        title: "Semiconductor Diodes, Zener & Logic Gates",
        question: {
          statement: "A Zener diode is primarily operated in the reverse-breakdown region to serve as a:",
          options: ["Half-wave rectifier", "Voltage regulator", "Power amplifier", "Photodetector"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "Zener diodes maintain a nearly constant voltage across terminals in reverse breakdown, acting as voltage regulators.",
        },
      },
    ],
  },

  // ================= CHEMISTRY (6 Sections) =================
  {
    subjectName: "Chemistry",
    subjectSlug: "chemistry",
    unitTitle: "1. Physical Chemistry",
    chapterTitle: "Atomic Structure, Thermodynamics & Kinetics",
    topics: [
      {
        title: "Atomic Structure",
        question: {
          statement: "Maximum number of electrons in a subshell with azimuthal quantum number l is given by:",
          options: ["2l + 1", "2(2l + 1)", "2n^2", "l(l + 1)"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "A subshell of quantum number l has (2l + 1) orbitals, holding up to 2(2l + 1) electrons.",
        },
      },
      {
        title: "Thermodynamics",
        question: {
          statement: "A process is spontaneous at constant temperature and pressure when Gibbs free energy change satisfies:",
          options: ["Delta G > 0", "Delta G < 0", "Delta G = 0", "Delta H > 0"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "At constant T and P, Delta G < 0 indicates thermodynamic spontaneity.",
        },
      },
      {
        title: "Chemical Kinetics",
        question: {
          statement: "For a first-order reaction, a plot of ln[A] versus time t is a straight line with slope equal to:",
          options: ["+k", "-k", "-k / 2.303", "+1 / k"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "Integrated first-order law ln[A]_t = ln[A]_0 - kt has slope -k.",
        },
      },
    ],
  },
  {
    subjectName: "Chemistry",
    subjectSlug: "chemistry",
    unitTitle: "2. Analytical Chemistry",
    chapterTitle: "Electrochemistry, Equilibrium & Solutions",
    topics: [
      {
        title: "Electrochemistry",
        question: {
          statement: "According to Kohlrausch's law of independent migration of ions, limiting molar conductivity of an electrolyte at infinite dilution is:",
          options: ["Product of ionic conductivities", "Sum of limiting molar conductivities of its constituent ions", "Independent of temperature", "Equal to specific conductance"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "At infinite dilution, each ion contributes independently to total molar conductivity.",
        },
      },
      {
        title: "Chemical Equilibrium",
        question: {
          statement: "According to Le Chatelier's principle, increasing pressure on a gaseous equilibrium N2(g) + 3H2(g) <=> 2NH3(g) shifts equilibrium:",
          options: ["Toward reactants", "Toward products (fewer gas moles)", "No shift occurs", "Stops the forward reaction"],
          correctAnswer: "B",
          difficulty: "MEDIUM",
          explanation: "4 moles of gas on left vs 2 moles on right; higher pressure favors the side with fewer gaseous moles.",
        },
      },
      {
        title: "Solutions",
        question: {
          statement: "Which colligative property is commonly preferred for determining molar mass of polymers and biomolecules?",
          options: ["Elevation in boiling point", "Depression in freezing point", "Osmotic pressure", "Relative lowering of vapor pressure"],
          correctAnswer: "C",
          difficulty: "MEDIUM",
          explanation: "Osmotic pressure can be measured accurately at room temperature without heating sensitive biomolecules.",
        },
      },
    ],
  },
  {
    subjectName: "Chemistry",
    subjectSlug: "chemistry",
    unitTitle: "3. Inorganic Chemistry",
    chapterTitle: "Periodic Table, s-, p-, d- & f-Block Elements",
    topics: [
      {
        title: "Periodic Table & s-Block Elements",
        question: {
          statement: "Across a period from left to right in the modern periodic table, atomic radius generally:",
          options: ["Increases", "Decreases", "Remains constant", "Doubles every group"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "Increasing nuclear charge pulls valence electrons closer across a period, decreasing atomic radius.",
        },
      },
      {
        title: "The p-Block Elements",
        question: {
          statement: "Inert pair effect becomes more prominent down Group 13 to Group 15 because:",
          options: ["ns^2 electrons become reluctant to participate in bonding", "Electronegativity increases downward", "Atomic mass decreases downward", "Ionization energy increases downward"],
          correctAnswer: "A",
          difficulty: "MEDIUM",
          explanation: "Poor shielding by d and f orbitals increases effective nuclear pull on ns^2 electrons in heavier elements.",
        },
      },
      {
        title: "d-Block Elements & Lanthanides",
        question: {
          statement: "Gradual decrease in atomic and ionic radii across the lanthanide series (La3+ to Lu3+) is known as:",
          options: ["Inert pair effect", "Lanthanide contraction", "Schottky defect", "Peptization"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "Poor shielding of 4f electrons causes progressive contraction across lanthanides.",
        },
      },
    ],
  },
  {
    subjectName: "Chemistry",
    subjectSlug: "chemistry",
    unitTitle: "4. Coordination and Material Chemistry",
    chapterTitle: "Coordination Compounds, Solid State & Surface Chemistry",
    topics: [
      {
        title: "Coordination Compounds",
        question: {
          statement: "A ligand that binds to a central metal ion through two donor atoms is called a:",
          options: ["Monodentate ligand", "Bidentate (chelating) ligand", "Ambidentate anion", "Counter ion"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "Bidentate ligands (such as ethane-1,2-diamine or oxalate) coordinate through two donor sites.",
        },
      },
      {
        title: "Solid-State Chemistry and Surface Chemistry",
        question: {
          statement: "Number of atoms per unit cell in a face-centered cubic (FCC) lattice is:",
          options: ["1", "2", "4", "6"],
          correctAnswer: "C",
          difficulty: "EASY",
          explanation: "FCC has 8 corner atoms (8 * 1/8 = 1) + 6 face-centered atoms (6 * 1/2 = 3) = 4 atoms per unit cell.",
        },
      },
    ],
  },
  {
    subjectName: "Chemistry",
    subjectSlug: "chemistry",
    unitTitle: "5. Basic principles of organic chemistry and Functionalized organic compounds",
    chapterTitle: "GOC, Hydrocarbons, Isomerism, Alcohols & Carbonyls",
    topics: [
      {
        title: "General Organic Chemistry & Isomerism",
        question: {
          statement: "Which intermediate species has an incomplete octet with six valence electrons and acts as an electrophile?",
          options: ["Carbanion", "Carbocation", "Free radical with paired electrons", "Alkane"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "A carbocation has a positively charged carbon with 6 valence electrons (sp2 hybridized).",
        },
      },
      {
        title: "Alcohols, Ethers, Aldehydes and Ketones",
        question: {
          statement: "Which reaction converts an aldehyde or ketone (with a carbonyl group) into a CH2 group using zinc amalgam and concentrated HCl?",
          options: ["Aldol condensation", "Clemmensen reduction", "Cannizzaro reaction", "Esterification"],
          correctAnswer: "B",
          difficulty: "MEDIUM",
          explanation: "Clemmensen reduction uses Zn-Hg / conc. HCl to reduce >C=O to >CH2.",
        },
      },
    ],
  },
  {
    subjectName: "Chemistry",
    subjectSlug: "chemistry",
    unitTitle: "6. Carboxylic acids, Organic nitrogen compounds, Biomolecules and Polymers",
    chapterTitle: "Carboxylic Acids, Amines, Biomolecules & Polymers",
    topics: [
      {
        title: "Carboxylic Acids and Organic Nitrogen Compounds",
        question: {
          statement: "Hofmann bromamide degradation of an amide (R-CONH2) with Br2 and aqueous/ethanolic NaOH yields an amine with:",
          options: ["One carbon atom more", "One carbon atom fewer", "Same number of carbon atoms", "Two carbon atoms fewer"],
          correctAnswer: "B",
          difficulty: "MEDIUM",
          explanation: "Hofmann bromamide reaction converts R-CONH2 into R-NH2, losing the carbonyl carbon.",
        },
      },
      {
        title: "Biomolecules and Polymers",
        question: {
          statement: "Nylon-6,6 is a condensation copolymer formed from hexamethylenediamine and:",
          options: ["Adipic acid", "Phenol", "Ethylene glycol", "Styrene"],
          correctAnswer: "A",
          difficulty: "EASY",
          explanation: "Nylon-6,6 is synthesized by polycondensation of hexamethylenediamine (6 C) and adipic acid (6 C).",
        },
      },
    ],
  },

  // ================= MATHEMATICS (10 Units) =================
  {
    subjectName: "Mathematics",
    subjectSlug: "mathematics",
    unitTitle: "1. Matrices and Applications",
    chapterTitle: "Matrices, Determinants & Linear Equations",
    topics: [
      {
        title: "Matrices and Applications",
        question: {
          statement: "For an invertible square matrix A of order n, (adj A) is related to A^-1 by:",
          options: ["A^-1 = |A| * adj(A)", "A^-1 = (1 / |A|) * adj(A)", "A^-1 = adj(A)^2", "A^-1 = |A|^2 * adj(A)"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "Since A * adj(A) = |A| * I, multiplying by A^-1 gives A^-1 = adj(A) / |A|.",
        },
      },
    ],
  },
  {
    subjectName: "Mathematics",
    subjectSlug: "mathematics",
    unitTitle: "2. Trigonometry and Complex Numbers",
    chapterTitle: "Trigonometry, Inverse Trig & Complex Numbers",
    topics: [
      {
        title: "Trigonometry and Complex Numbers",
        question: {
          statement: "If z = x + iy is a complex number, |z|^2 is equal to:",
          options: ["x^2 - y^2", "x^2 + y^2", "2xy", "x + y"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "Modulus |z| = sqrt(x^2 + y^2), so |z|^2 = x^2 + y^2.",
        },
      },
    ],
  },
  {
    subjectName: "Mathematics",
    subjectSlug: "mathematics",
    unitTitle: "3. Analytical Geometry of two dimensions",
    chapterTitle: "Straight Lines & Conic Sections",
    topics: [
      {
        title: "Analytical Geometry of two dimensions",
        question: {
          statement: "For the standard ellipse x^2/a^2 + y^2/b^2 = 1 with a > b, eccentricity e satisfies:",
          options: ["b^2 = a^2(1 - e^2)", "b^2 = a^2(1 + e^2)", "a^2 = b^2(1 - e^2)", "e > 1"],
          correctAnswer: "A",
          difficulty: "EASY",
          explanation: "For an ellipse with a > b, 0 < e < 1 and b^2 = a^2(1 - e^2).",
        },
      },
    ],
  },
  {
    subjectName: "Mathematics",
    subjectSlug: "mathematics",
    unitTitle: "4. Vector Algebra",
    chapterTitle: "Dot, Cross & Triple Products",
    topics: [
      {
        title: "Vector Algebra",
        question: {
          statement: "Two non-zero vectors a and b are perpendicular to each other if and only if:",
          options: ["a x b = 0", "a . b = 0", "|a| = |b|", "a + b = 0"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "a . b = |a||b| cos(90 deg) = 0 when a and b are orthogonal.",
        },
      },
    ],
  },
  {
    subjectName: "Mathematics",
    subjectSlug: "mathematics",
    unitTitle: "5. Analytical Geometry of Three Dimensions",
    chapterTitle: "Lines and Planes in 3D",
    topics: [
      {
        title: "Analytical Geometry of Three Dimensions",
        question: {
          statement: "If a line makes angles alpha, beta, and gamma with the positive x, y, and z axes respectively, then cos^2(alpha) + cos^2(beta) + cos^2(gamma) equals:",
          options: ["0", "1", "2", "3"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "Sum of squares of direction cosines l^2 + m^2 + n^2 = 1.",
        },
      },
    ],
  },
  {
    subjectName: "Mathematics",
    subjectSlug: "mathematics",
    unitTitle: "6. Differential Calculus",
    chapterTitle: "Limits, Continuity, Derivatives & Maxima/Minima",
    topics: [
      {
        title: "Differential Calculus",
        question: {
          statement: "If f''(c) > 0 at a critical point x = c where f'(c) = 0, then f has a:",
          options: ["Local maximum at x = c", "Local minimum at x = c", "Point of inflection only", "Discontinuity at x = c"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "By the second derivative test, f'(c) = 0 and f''(c) > 0 gives a local minimum.",
        },
      },
    ],
  },
  {
    subjectName: "Mathematics",
    subjectSlug: "mathematics",
    unitTitle: "7. Integral Calculus and its Applications",
    chapterTitle: "Indefinite/Definite Integrals & Area Under Curves",
    topics: [
      {
        title: "Integral Calculus and its Applications",
        question: {
          statement: "If f(x) is an odd function on [-a, a], the definite integral from -a to a of f(x) dx equals:",
          options: ["2 * integral(0 to a) f(x) dx", "0", "a * f(a)", "f(a) - f(-a)"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "For f(-x) = -f(x), symmetric contributions over [-a, a] cancel to 0.",
        },
      },
    ],
  },
  {
    subjectName: "Mathematics",
    subjectSlug: "mathematics",
    unitTitle: "8. Ordinary Differential Equations",
    chapterTitle: "Order, Degree & First-Order ODEs",
    topics: [
      {
        title: "Ordinary Differential Equations",
        question: {
          statement: "The integrating factor (IF) of the first-order linear differential equation dy/dx + P(x)y = Q(x) is:",
          options: ["e^(integral P(x) dx)", "e^(-integral P(x) dx)", "integral P(x) dx", "ln|P(x)|"],
          correctAnswer: "A",
          difficulty: "EASY",
          explanation: "Multiplying dy/dx + P(x)y = Q(x) by exp(integral P(x) dx) makes the LHS an exact derivative.",
        },
      },
    ],
  },
  {
    subjectName: "Mathematics",
    subjectSlug: "mathematics",
    unitTitle: "9. Probability and Statistics",
    chapterTitle: "Probability Theorems & Random Variables",
    topics: [
      {
        title: "Probability and Statistics",
        question: {
          statement: "For any two events A and B, P(A union B) is given by:",
          options: ["P(A) + P(B) + P(A intersection B)", "P(A) + P(B) - P(A intersection B)", "P(A) * P(B)", "P(A) - P(B)"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "Addition theorem of probability states P(A U B) = P(A) + P(B) - P(A n B).",
        },
      },
    ],
  },
  {
    subjectName: "Mathematics",
    subjectSlug: "mathematics",
    unitTitle: "10. Discrete Mathematics",
    chapterTitle: "Sets, Relations, Functions, Series, Permutations & Logic",
    topics: [
      {
        title: "Discrete Mathematics",
        question: {
          statement: "In the binomial expansion of (x + y)^n, the total number of terms is:",
          options: ["n", "n - 1", "n + 1", "2n"],
          correctAnswer: "C",
          difficulty: "EASY",
          explanation: "Expanding (x + y)^n yields (n + 1) terms from r = 0 to r = n.",
        },
      },
    ],
  },

  // ================= BIOLOGY (10 Units) =================
  {
    subjectName: "Biology",
    subjectSlug: "biology",
    unitTitle: "1. Taxonomy",
    chapterTitle: "Classification Systems, Morphology & Anatomy",
    topics: [
      {
        title: "Taxonomy",
        question: {
          statement: "R.H. Whittaker proposed the five-kingdom classification based on cell structure, thallus organization, mode of nutrition, reproduction, and:",
          options: ["Phylogenetic relationships", "Flower color", "Chromosome count only", "Habitat altitude"],
          correctAnswer: "A",
          difficulty: "EASY",
          explanation: "Whittaker's five-kingdom system incorporates phylogenetic/evolutionary relationships.",
        },
      },
    ],
  },
  {
    subjectName: "Biology",
    subjectSlug: "biology",
    unitTitle: "2. Cell and Molecular Biology",
    chapterTitle: "Cell Structure, Cell Cycle & Molecular Genetics",
    topics: [
      {
        title: "Cell and Molecular Biology",
        question: {
          statement: "In DNA double helix, complementary base pairing joins adenine with thymine via:",
          options: ["One hydrogen bond", "Two hydrogen bonds", "Three hydrogen bonds", "Peptide bonds"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "A pairs with T via 2 hydrogen bonds, while G pairs with C via 3 hydrogen bonds.",
        },
      },
    ],
  },
  {
    subjectName: "Biology",
    subjectSlug: "biology",
    unitTitle: "3. Reproduction",
    chapterTitle: "Plant & Human Reproduction",
    topics: [
      {
        title: "Reproduction",
        question: {
          statement: "In flowering plants (angiosperms), double fertilization involves syngamy and:",
          options: ["Triple fusion", "Binary fission", "Parthenogenesis", "Sporulation"],
          correctAnswer: "A",
          difficulty: "EASY",
          explanation: "One male gamete fuses with the egg cell (syngamy) and the second fuses with two polar nuclei (triple fusion).",
        },
      },
    ],
  },
  {
    subjectName: "Biology",
    subjectSlug: "biology",
    unitTitle: "4. Genetics and evolution",
    chapterTitle: "Mendelian/Chromosomal Genetics & Evolution",
    topics: [
      {
        title: "Genetics and evolution",
        question: {
          statement: "Hardy-Weinberg equilibrium states that allele frequencies in a population remain constant in the absence of evolutionary forces such as:",
          options: ["Mutation, selection, genetic drift, migration, and non-random mating", "Mitosis alone", "Transpiration", "Osmosis"],
          correctAnswer: "A",
          difficulty: "EASY",
          explanation: "p^2 + 2pq + q^2 = 1 holds under random mating with no selection, mutation, drift, or gene flow.",
        },
      },
    ],
  },
  {
    subjectName: "Biology",
    subjectSlug: "biology",
    unitTitle: "5. Human health and diseases",
    chapterTitle: "Pathogens, Immunity & Public Health",
    topics: [
      {
        title: "Human health and diseases",
        question: {
          statement: "Malaria in humans is caused by protozoan parasites of the genus:",
          options: ["Plasmodium", "Salmonella", "Entamoeba", "Wuchereria"],
          correctAnswer: "A",
          difficulty: "EASY",
          explanation: "Plasmodium species (such as P. vivax and P. falciparum) cause malaria transmitted by female Anopheles mosquitoes.",
        },
      },
    ],
  },
  {
    subjectName: "Biology",
    subjectSlug: "biology",
    unitTitle: "6. Biochemistry",
    chapterTitle: "Biomolecules, Enzymes & Cellular Metabolism",
    topics: [
      {
        title: "Biochemistry",
        question: {
          statement: "Enzymes accelerate biochemical reactions primarily by:",
          options: ["Increasing activation energy", "Lowering activation energy", "Changing equilibrium constant K_eq", "Consuming themselves permanently"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "Enzymes lower the activation energy barrier without altering the equilibrium constant.",
        },
      },
    ],
  },
  {
    subjectName: "Biology",
    subjectSlug: "biology",
    unitTitle: "7. Plant physiology",
    chapterTitle: "Transport, Photosynthesis, Respiration & Growth",
    topics: [
      {
        title: "Plant physiology",
        question: {
          statement: "In higher plants, the light-dependent reactions of photosynthesis take place in the:",
          options: ["Stroma", "Thylakoid membrane", "Mitochondrial matrix", "Nucleolus"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "Photosystems and electron transport chains are embedded in the thylakoid membrane to produce ATP and NADPH.",
        },
      },
    ],
  },
  {
    subjectName: "Biology",
    subjectSlug: "biology",
    unitTitle: "8. Human physiology",
    chapterTitle: "Organ Systems & Hormonal Regulation",
    topics: [
      {
        title: "Human physiology",
        question: {
          statement: "The functional filtration unit of the human kidney is the:",
          options: ["Alveolus", "Nephron", "Neuron", "Sarcomere"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "Each human kidney contains roughly a million nephrons performing filtration, reabsorption, and secretion.",
        },
      },
    ],
  },
  {
    subjectName: "Biology",
    subjectSlug: "biology",
    unitTitle: "9. Biotechnology and its applications",
    chapterTitle: "rDNA Technology, GMOs & Genomics",
    topics: [
      {
        title: "Biotechnology and its applications",
        question: {
          statement: "Restriction endonucleases are widely used in recombinant DNA technology because they cleave DNA at:",
          options: ["Random non-specific sites", "Specific palindromic recognition sequences", "RNA primers only", "Protein peptide bonds"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "Type II restriction endonucleases recognize specific palindromic nucleotide sequences and cut DNA.",
        },
      },
    ],
  },
  {
    subjectName: "Biology",
    subjectSlug: "biology",
    unitTitle: "10. Biodiversity, ecology and environment",
    chapterTitle: "Ecosystems, Nutrient Cycles & Conservation",
    topics: [
      {
        title: "Biodiversity, ecology and environment",
        question: {
          statement: "According to Lindeman's 10% law, approximately what percentage of energy is transferred from one trophic level to the next?",
          options: ["1%", "10%", "50%", "90%"],
          correctAnswer: "B",
          difficulty: "EASY",
          explanation: "Roughly 10% of energy passes from a lower trophic level to the next higher trophic level.",
        },
      },
    ],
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
    throw new Error("VITEEE examination not found in database. Run base exam seed first.");
  }

  let syllabus = await db.syllabus.findUnique({
    where: { examinationId_version: { examinationId: exam.id, version: 1 } },
  });

  if (!syllabus) {
    syllabus = await db.syllabus.create({
      data: {
        examinationId: exam.id,
        version: 1,
        status: "VERIFIED",
        verifiedAt: new Date(),
      },
    });
  }

  let unitPos = 1;
  let seededTopics = 0;
  let seededQuestions = 0;

  for (const uSeed of VITEEE_SYLLABUS_AND_QUESTIONS) {
    const subject = await db.subject.upsert({
      where: { slug: uSeed.subjectSlug },
      update: { name: uSeed.subjectName },
      create: { slug: uSeed.subjectSlug, name: uSeed.subjectName },
    });

    let unit = await db.unit.findFirst({
      where: { syllabusId: syllabus.id, subjectId: subject.id, title: uSeed.unitTitle },
    });
    if (!unit) {
      unit = await db.unit.create({
        data: {
          syllabusId: syllabus.id,
          subjectId: subject.id,
          title: uSeed.unitTitle,
          position: unitPos,
        },
      });
    }

    let chapter = await db.chapter.findFirst({
      where: { unitId: unit.id, title: uSeed.chapterTitle },
    });
    if (!chapter) {
      chapter = await db.chapter.create({
        data: {
          unitId: unit.id,
          title: uSeed.chapterTitle,
          position: 1,
        },
      });
    }

    let topicPos = 1;
    for (const tSeed of uSeed.topics) {
      let topic = await db.topic.findFirst({
        where: { chapterId: chapter.id, title: tSeed.title },
      });
      if (!topic) {
        topic = await db.topic.create({
          data: {
            chapterId: chapter.id,
            title: tSeed.title,
            position: topicPos,
            difficulty: tSeed.question.difficulty,
          },
        });
        seededTopics += 1;
      }

      const contentHash = makeHash(`VITEEE|${uSeed.subjectName}|${tSeed.title}|${tSeed.question.statement}`);
      const existingQ = await db.question.findUnique({ where: { contentHash } });

      if (!existingQ) {
        await db.question.create({
          data: {
            examinationId: exam.id,
            subjectId: subject.id,
            chapterId: chapter.id,
            topicId: topic.id,
            statement: tSeed.question.statement,
            type: "MCQ",
            difficulty: tSeed.question.difficulty,
            correctAnswer: tSeed.question.correctAnswer,
            explanation: tSeed.question.explanation,
            source: "MANUAL",
            marks: 1,
            negativeMarks: 0,
            reviewStatus: "APPROVED",
            contentHash,
            options: {
              create: tSeed.question.options.map((text, idx) => ({
                label: ["A", "B", "C", "D"][idx],
                text,
                position: idx + 1,
              })),
            },
          },
        });
        seededQuestions += 1;
      } else if (!existingQ.topicId || !existingQ.chapterId) {
        await db.question.update({
          where: { id: existingQ.id },
          data: { topicId: topic.id, chapterId: chapter.id },
        });
      }

      topicPos += 1;
    }

    unitPos += 1;
  }

  console.log(`VITEEE seed complete. New topics: ${seededTopics}, New questions: ${seededQuestions}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });