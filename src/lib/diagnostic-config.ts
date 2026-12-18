export type DiagnosticRule = {
  examCode: string;
  correctMarks: number;
  mcqNegativeMarks: number;
  natNegativeMarks: number;
  totalMarks: number;
  durationMinutes?: number;
};

const DIAGNOSTIC_RULES: Record<string, DiagnosticRule> = {
  JEE: { examCode: "JEE", correctMarks: 4, mcqNegativeMarks: 1, natNegativeMarks: 0, totalMarks: 300 },
  NEET: { examCode: "NEET", correctMarks: 4, mcqNegativeMarks: 1, natNegativeMarks: 0, totalMarks: 720 },
};

export function getDiagnosticRule(examCode?: string | null, _title?: string | null): DiagnosticRule | null {
  if (!examCode) return null;
  const key = examCode.trim().toUpperCase();
  if (DIAGNOSTIC_RULES[key]) return DIAGNOSTIC_RULES[key];
  if (key.includes("JEE")) return DIAGNOSTIC_RULES.JEE;
  if (key.includes("NEET")) return DIAGNOSTIC_RULES.NEET;
  return null;
}
export type QuestionMarkingInput = {
  type?: string | null;
  questionType?: string | null;
  kind?: string | null;
  marks?: number | null;
  negativeMarks?: number | null;
};

export function isNumericalQuestion(q: QuestionMarkingInput): boolean {
  const raw = `${q.type ?? ""} ${q.questionType ?? ""} ${q.kind ?? ""}`
    .trim()
    .toUpperCase();
  return (
    raw.includes("NAT") ||
    raw.includes("NUMERICAL") ||
    raw.includes("INTEGER") ||
    raw.includes("NUMERIC")
  );
}

export function getQuestionMarking(
  rule: DiagnosticRule | null,
  q: QuestionMarkingInput
): { correct: number; wrongPenalty: number; label: string } {
  if (!rule) {
    const correct = typeof q.marks === "number" ? q.marks : 4;
    const wrongPenalty = Math.abs(q.negativeMarks ?? 0);
    return {
      correct,
      wrongPenalty,
      label: wrongPenalty > 0 ? `+${correct} / -${wrongPenalty}` : `+${correct} / 0`,
    };
  }

  const isNat = isNumericalQuestion(q);
  const wrongPenalty = isNat
    ? Math.abs(rule.natNegativeMarks)
    : Math.abs(rule.mcqNegativeMarks);

  return {
    correct: rule.correctMarks,
    wrongPenalty,
    label: isNat
      ? `NAT: +${rule.correctMarks} / -${wrongPenalty}`
      : `MCQ: +${rule.correctMarks} / -${wrongPenalty}`,
  };
}

export function scoreDiagnosticAnswer(params: {
  rule: DiagnosticRule;
  question: QuestionMarkingInput;
  selectedAnswer: string | null | undefined;
  correctAnswer: string;
}): number {
  const answer = (params.selectedAnswer ?? "").trim();
  if (!answer) return 0;

  const isCorrect =
    answer.toLowerCase() === params.correctAnswer.trim().toLowerCase();
  if (isCorrect) return params.rule.correctMarks;

  const penalty = isNumericalQuestion(params.question)
    ? Math.abs(params.rule.natNegativeMarks)
    : Math.abs(params.rule.mcqNegativeMarks);

  return -penalty;
}


