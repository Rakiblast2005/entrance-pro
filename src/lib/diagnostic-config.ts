export type DiagnosticRule = {
  questionCount: 9;
  durationMinutes: number;
  correctMarks: number;
  mcqNegativeMarks: number; // positive magnitude, e.g. 1 means -1
  natNegativeMarks: number; // positive magnitude, e.g. 0 means no negative
  totalMarks: number;
};

export const DIAGNOSTIC_RULES: Record<string, DiagnosticRule> = {
  AEEE: {
    questionCount: 9,
    durationMinutes: 15, // adjust if you have a specific AEEE target
    correctMarks: 3,
    mcqNegativeMarks: 1,
    natNegativeMarks: 1,
    totalMarks: 27,
  },
  BITSAT: {
    questionCount: 9,
    durationMinutes: 13,
    correctMarks: 3,
    mcqNegativeMarks: 1,
    natNegativeMarks: 1,
    totalMarks: 27,
  },
  SNUCEE: {
    questionCount: 9,
    durationMinutes: 17,
    correctMarks: 4,
    mcqNegativeMarks: 1,
    natNegativeMarks: 1,
    totalMarks: 36,
  },
  VITEEE: {
    questionCount: 9,
    durationMinutes: 11,
    correctMarks: 4,
    mcqNegativeMarks: 1,
    natNegativeMarks: 1,
    totalMarks: 36,
  },
  SRMJEEE: {
    questionCount: 9,
    durationMinutes: 11,
    correctMarks: 1,
    mcqNegativeMarks: 0,
    natNegativeMarks: 0,
    totalMarks: 9,
  },
  "JEE MAIN": {
    questionCount: 9,
    durationMinutes: 22,
    correctMarks: 4,
    mcqNegativeMarks: 1,
    natNegativeMarks: 1,
    totalMarks: 36,
  },
  MET: {
    questionCount: 9,
    durationMinutes: 18,
    correctMarks: 4,
    mcqNegativeMarks: 1,
    natNegativeMarks: 0,
    totalMarks: 36,
  },
  COMEDK: {
    questionCount: 9,
    durationMinutes: 9,
    correctMarks: 1,
    mcqNegativeMarks: 0,
    natNegativeMarks: 0,
    totalMarks: 9,
  },
};

export function getDiagnosticRule(examCode: string, title: string): DiagnosticRule | null {
  if (!/diagnostic/i.test(title)) return null;
  const code = examCode.trim().toUpperCase();
  if (code.includes("COMEDK")) return DIAGNOSTIC_RULES.COMEDK;
  if (code.includes("JEE")) return DIAGNOSTIC_RULES["JEE MAIN"];
  return DIAGNOSTIC_RULES[code] ?? null;
}
