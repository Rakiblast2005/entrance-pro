export type DifficultyLevel = "EASY" | "MEDIUM" | "HARD";

export type ExamCalibration = {
  /** Target mix for diagnostic / exam-authentic practice (sums to 100) */
  mix: { easy: number; medium: number; hard: number };
  /** Default difficulty when a student opens an exam without picking one */
  defaultFilter: DifficultyLevel | "MIXED";
  /** Short coaching note shown in Question Bank & Mock header */
  examStyleHint: string;
  /** Whether NAT / numerical questions are common */
  hasNumerical: boolean;
};

export const DEFAULT_CALIBRATION: ExamCalibration = {
  mix: { easy: 40, medium: 40, hard: 20 },
  defaultFilter: "MIXED",
  examStyleHint: "Balanced mix of core concepts, standard applications, and speed checks.",
  hasNumerical: false,
};

export const EXAM_CALIBRATIONS: Record<string, ExamCalibration> = {
  "JEE ADVANCED": {
    mix: { easy: 15, medium: 35, hard: 50 },
    defaultFilter: "HARD",
    examStyleHint: "Heavy multi-concept & analytical problems; prioritize accuracy over raw speed.",
    hasNumerical: true,
  },
  "JEE MAIN": {
    mix: { easy: 25, medium: 45, hard: 30 },
    defaultFilter: "MIXED",
    examStyleHint: "Assertion/statement traps & NAT precision; watch -1 penalties.",
    hasNumerical: true,
  },
  BITSAT: {
    mix: { easy: 35, medium: 45, hard: 20 },
    defaultFilter: "MIXED",
    examStyleHint: "Speed-first exam; build fast Easy/Medium instincts before chasing Hard sets.",
    hasNumerical: false,
  },
  MET: {
    mix: { easy: 35, medium: 45, hard: 20 },
    defaultFilter: "MIXED",
    examStyleHint: "Use NATs where penalty is lighter; cut blind MCQ guesses.",
    hasNumerical: true,
  },
  VITEEE: {
    mix: { easy: 45, medium: 40, hard: 15 },
    defaultFilter: "EASY",
    examStyleHint: "High-pace formula & concept recall; minimize time spent stuck on one item.",
    hasNumerical: false,
  },
  SRMJEEE: {
    mix: { easy: 45, medium: 40, hard: 15 },
    defaultFilter: "EASY",
    examStyleHint: "No negative marking—attempt all questions cleanly within the time budget.",
    hasNumerical: false,
  },
  COMEDK: {
    mix: { easy: 45, medium: 40, hard: 15 },
    defaultFilter: "EASY",
    examStyleHint: "Fast accuracy drill; don't lose momentum on lengthy calculations.",
    hasNumerical: false,
  },
  SNUCEE: {
    mix: { easy: 35, medium: 45, hard: 20 },
    defaultFilter: "MIXED",
    examStyleHint: "Concept-driven reasoning; protect marks against 25% negative deductions.",
    hasNumerical: true,
  },
  AEEE: {
    mix: { easy: 40, medium: 40, hard: 20 },
    defaultFilter: "MIXED",
    examStyleHint: "NCERT-aligned fundamentals plus moderate multi-step applications.",
    hasNumerical: false,
  },
};

export function getExamCalibration(examCode: string): ExamCalibration {
  const code = examCode.trim().toUpperCase();
  if (code.includes("ADVANCED")) return EXAM_CALIBRATIONS["JEE ADVANCED"];
  if (code.includes("JEE")) return EXAM_CALIBRATIONS["JEE MAIN"];
  if (code.includes("SRM")) return EXAM_CALIBRATIONS.SRMJEEE;
  if (code.includes("COMEDK")) return EXAM_CALIBRATIONS.COMEDK;
  if (code.includes("BITSAT")) return EXAM_CALIBRATIONS.BITSAT;
  if (code.includes("MET")) return EXAM_CALIBRATIONS.MET;
  if (code.includes("VIT")) return EXAM_CALIBRATIONS.VITEEE;
  if (code.includes("SNU")) return EXAM_CALIBRATIONS.SNUCEE;
  if (code.includes("AEEE")) return EXAM_CALIBRATIONS.AEEE;
  return EXAM_CALIBRATIONS[code] ?? DEFAULT_CALIBRATION;
}
