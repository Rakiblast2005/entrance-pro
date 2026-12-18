import { getDiagnosticRule, scoreDiagnosticAnswer } from "@/lib/diagnostic-config";

const rule = getDiagnosticRule(mockTest.examination.code, mockTest.title);

let score = 0;
for (const link of mockTest.questions) {
  const q = link.question;
  const selected = answers?.[q.id] ?? null;

  if (rule) {
    score += scoreDiagnosticAnswer({
      rule,
      question: {
        type: q.type ?? q.questionType,
        marks: q.marks,
        negativeMarks: q.negativeMarks,
      },
      selectedAnswer: selected,
      correctAnswer: q.correctAnswer,
    });
  } else {
    const trimmed = (selected ?? "").trim();
    if (!trimmed) continue;
    if (trimmed.toLowerCase() === q.correctAnswer.trim().toLowerCase()) {
      score += q.marks ?? 4;
    } else {
      score -= Math.abs(q.negativeMarks ?? 0);
    }
  }
}

const totalMarks = rule ? rule.totalMarks : mockTest.totalMarks;
