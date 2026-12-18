"use client";

import { getDiagnosticRule, scoreDiagnosticAnswer, type DiagnosticRule } from "@/lib/diagnostic-config";

export type RunnerQuestionLink = {
  question: {
    id: string;
    statement: string;
    type: string;
    marks: number;
    negativeMarks: number;
    correctAnswer: string;
    options?: Array<{ id: string; label: string; text: string; position: number }>;
  };
};

export type RunnerMockTest = {
  id: string;
  title: string;
  totalMarks: number;
  examination: { code: string };
  questions: RunnerQuestionLink[];
};

export function computeMockTestScore(mockTest: RunnerMockTest, answers: Record<string, string | null | undefined>) {
  const rule = getDiagnosticRule(mockTest.examination.code, mockTest.title);
  let score = 0;
  for (const link of mockTest.questions) {
    const q = link.question;
    const selected = answers[q.id] ?? null;
    if (rule) {
      score += scoreDiagnosticAnswer({ rule, question: { type: q.type, marks: q.marks, negativeMarks: q.negativeMarks }, selectedAnswer: selected, correctAnswer: q.correctAnswer });
    } else {
      const trimmed = (selected ?? "").trim();
      if (!trimmed) continue;
      if (trimmed.toLowerCase() === q.correctAnswer.trim().toLowerCase()) score += q.marks ?? 4;
      else score -= Math.abs(q.negativeMarks ?? 0);
    }
  }
  return { score, totalMarks: rule ? rule.totalMarks : mockTest.totalMarks };
}

export type MockTestRunnerProps = { attemptUserId?: string; mockTestId?: string; title?: string; examCode?: string; durationSeconds?: number; totalMarks?: number; diagnosticRule?: DiagnosticRule | null; questions?: Array<Record<string, unknown>>; mockTest?: RunnerMockTest; }; export function CbtRunner(props: MockTestRunnerProps) { const mockTest = props.mockTest; const title = props.title ?? mockTest?.title ?? "Mock Test"; const totalMarks = props.totalMarks ?? mockTest?.totalMarks ?? 0; const items = props.questions ?? mockTest?.questions ?? [];
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{title}</h2>
        <span className="text-sm text-muted-foreground">{items.length} questions · {totalMarks} marks</span>
      </div>
      <div className="space-y-3">
        {items.map((link: any, idx: number) => { const q = link?.question ?? link; const key = q?.id ?? link?.id ?? idx; return (<div key={key} className="rounded-md border p-4 text-sm"><p className="font-medium">Q{idx + 1}. {q?.statement ?? q?.prompt ?? ""}</p></div>); })}
      </div>
    </div>
  );
}


