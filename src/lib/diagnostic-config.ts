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
    durationMinutes: 15,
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

export function getDiagnosticRule(
  examCode: string | null | undefined,
  title: string | null | undefined,
): DiagnosticRule | null {
  if (!examCode || !title || !/diagnostic/i.test(title)) return null;
  const code = examCode.trim().toUpperCase();
  if (DIAGNOSTIC_RULES[code]) return DIAGNOSTIC_RULES[code]; // exact match first
  const compact = code.replace(/[^A-Z0-9]/g, "");
  if (compact.startsWith("COMEDK")) return DIAGNOSTIC_RULES.COMEDK; // "COMEDK UGET"
  if (compact === "JEE" || compact === "JEEMAIN") return DIAGNOSTIC_RULES["JEE MAIN"];
  return null;
}

export type QuestionMarkingInput = {
  type?: string | null;
  marks?: number | null;
  negativeMarks?: number | null;
};

export function isNumericalQuestion(q: QuestionMarkingInput): boolean {
  const t = (q.type ?? "").toUpperCase();
  return t.includes("NAT") || t.includes("NUMERIC") || t.includes("INTEGER");
}

export function scoreDiagnosticAnswer(params: {
  rule: DiagnosticRule;
  question: QuestionMarkingInput;
  selectedAnswer: string | null | undefined;
  correctAnswer: string;
}): number {
  const answer = (params.selectedAnswer ?? "").trim();
  if (!answer) return 0;
  if (answer.toLowerCase() === params.correctAnswer.trim().toLowerCase()) {
    return params.rule.correctMarks;
  }
  return -(isNumericalQuestion(params.question)
    ? params.rule.natNegativeMarks
    : params.rule.mcqNegativeMarks);
}
