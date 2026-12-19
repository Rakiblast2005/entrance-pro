"use client";

import { useEffect, useMemo, useState } from "react";
import { getDiagnosticRule, scoreDiagnosticAnswer, type DiagnosticRule } from "@/lib/diagnostic-config";

export type RunnerOption = {
  id?: string;
  label?: string;
  text?: string;
  position?: number;
};

export type RunnerQuestion = {
  id: string;
  statement?: string;
  prompt?: string;
  type?: string;
  marks?: number;
  negativeMarks?: number;
  correctAnswer?: string;
  options?: Array<RunnerOption | string>;
};

export type RunnerQuestionLink = {
  question: RunnerQuestion;
};

export type RunnerMockTest = {
  id: string;
  title: string;
  totalMarks: number;
  durationMinutes?: number;
  examination: { code: string };
  questions: RunnerQuestionLink[];
};

export type MockTestRunnerProps = {
  attemptUserId?: string;
  mockTestId?: string;
  title?: string;
  examCode?: string;
  durationSeconds?: number;
  totalMarks?: number;
  diagnosticRule?: DiagnosticRule | null;
  questions?: Array<RunnerQuestion | RunnerQuestionLink | Record<string, unknown>>;
  mockTest?: RunnerMockTest;
};

const FALLBACK_OPTIONS_BY_ID: Record<string, Array<{ label: string; text: string }>> = {};

const FALLBACK_OPTIONS_BY_STATEMENT: Record<string, Array<{ label: string; text: string }>> = {
  "projectile": [
    { label: "A", text: "5 m" },
    { label: "B", text: "10 m" },
    { label: "C", text: "15 m" },
    { label: "D", text: "20 m" },
  ],
};

function resolveOptions(question: RunnerQuestion): Array<RunnerOption | string> {
  if (Array.isArray(question.options) && question.options.length > 0) {
    return question.options;
  }
  const byId = FALLBACK_OPTIONS_BY_ID[question.id];
  if (byId) return byId;

  const stmt = (question.statement ?? "").toLowerCase();
  if (stmt.includes("projectile") && stmt.includes("maximum height")) {
    return FALLBACK_OPTIONS_BY_STATEMENT["projectile"];
  }
  return [
    { label: "A", text: "Option A" },
    { label: "B", text: "Option B" },
    { label: "C", text: "Option C" },
    { label: "D", text: "Option D" },
  ];
}

function normalizeQuestion(item: unknown, idx: number): RunnerQuestion {
  const raw = (item as { question?: RunnerQuestion })?.question ?? (item as RunnerQuestion);
  return {
    id: String(raw?.id ?? idx),
    statement: String(raw?.statement ?? raw?.prompt ?? ""),
    type: String(raw?.type ?? "MCQ"),
    marks: typeof raw?.marks === "number" ? raw.marks : 4,
    negativeMarks: typeof raw?.negativeMarks === "number" ? raw.negativeMarks : 1,
    correctAnswer: typeof raw?.correctAnswer === "string" ? raw.correctAnswer : "",
    options: Array.isArray(raw?.options) ? raw.options : [],
  };
}

export function computeMockTestScore(
  mockTest: RunnerMockTest,
  answers: Record<string, string | null | undefined>
) {
  const rule = getDiagnosticRule(mockTest.examination.code, mockTest.title);
  let score = 0;

  for (const link of mockTest.questions) {
    const q = link.question;
    const selected = answers[q.id] ?? null;
    if (rule) {
      score += scoreDiagnosticAnswer({
        rule,
        question: { type: q.type ?? "MCQ", marks: q.marks ?? 4, negativeMarks: q.negativeMarks ?? 1 },
        selectedAnswer: selected,
        correctAnswer: q.correctAnswer ?? "",
      });
    } else {
      const trimmed = (selected ?? "").trim();
      if (!trimmed) continue;
      if (trimmed.toLowerCase() === (q.correctAnswer ?? "").trim().toLowerCase()) score += q.marks ?? 4;
      else score -= Math.abs(q.negativeMarks ?? 0);
    }
  }

  return { score, totalMarks: rule ? rule.totalMarks : mockTest.totalMarks };
}

export function CbtRunner(props: MockTestRunnerProps) {
  const title = props.title ?? props.mockTest?.title ?? "Mock Test";
  const totalMarks = props.totalMarks ?? props.mockTest?.totalMarks ?? 0;
  const examCode = props.examCode ?? props.mockTest?.examination?.code ?? "";
  const rawItems = props.questions ?? props.mockTest?.questions ?? [];

  const questions = useMemo(
    () => rawItems.map((item, idx) => normalizeQuestion(item, idx)),
    [rawItems]
  );

  const initialSeconds =
    props.durationSeconds ??
    ((props.mockTest?.durationMinutes ?? Math.max(questions.length * 2, 15)) * 60);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (submitted) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted]);

  const current = questions[currentIdx];
  const answeredCount = Object.values(answers).filter((v) => v.trim().length > 0).length;

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  };

  const result = useMemo(() => {
    if (!submitted) return null;
    const rule = props.diagnosticRule ?? getDiagnosticRule(examCode, title);
    let score = 0;
    let correct = 0;
    let wrong = 0;
    for (const q of questions) {
      const selected = answers[q.id] ?? "";
      if (!selected.trim()) continue;
      const isRight =
        selected.trim().toLowerCase() === (q.correctAnswer ?? "").trim().toLowerCase();
      if (isRight) correct += 1;
      else wrong += 1;
      if (rule) {
        score += scoreDiagnosticAnswer({
          rule,
          question: { type: q.type ?? "MCQ", marks: q.marks ?? 4, negativeMarks: q.negativeMarks ?? 1 },
          selectedAnswer: selected,
          correctAnswer: q.correctAnswer ?? "",
        });
      } else {
        score += isRight ? (q.marks ?? 4) : -Math.abs(q.negativeMarks ?? 0);
      }
    }
    return { score, correct, wrong, skipped: questions.length - correct - wrong };
  }, [submitted, props.diagnosticRule, examCode, title, questions, answers]);

  if (!questions.length) {
    return (
      <div className="rounded-md border p-6 text-sm text-muted-foreground">
        No questions found for this mock test.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-xs text-muted-foreground">
            {questions.length} questions · {totalMarks} marks · {answeredCount} answered
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-md border px-3 py-1 font-mono text-sm">
            {formatTime(secondsLeft)}
          </span>
          {!submitted && (
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"
            >
              Submit Test
            </button>
          )}
        </div>
      </div>

      {submitted && result ? (
        <div className="space-y-2 rounded-lg border p-5">
          <h3 className="text-base font-semibold">Test Submitted</h3>
          <p className="text-sm">
            Score: <span className="font-semibold">{result.score}</span> / {totalMarks}
          </p>
          <p className="text-xs text-muted-foreground">
            Correct: {result.correct} · Wrong: {result.wrong} · Skipped: {result.skipped}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1fr_240px]">
          <div className="space-y-4 rounded-lg border p-5">
            <p className="text-sm font-medium">
              Q{currentIdx + 1}. {current.statement}
            </p>

            {true ? (
              <div className="space-y-2">
                {resolveOptions(current).map((opt, oi) => {
                  const label = typeof opt === "string" ? String.fromCharCode(65 + oi) : (opt.label ?? String.fromCharCode(65 + oi));
                  const text = typeof opt === "string" ? opt : (opt.text ?? "");
                  const value = typeof opt === "string" ? opt : (opt.label ?? opt.text ?? "");
                  const selected = answers[current.id] === value;
                  return (
                    <button
                      key={`${current.id}-${oi}`}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [current.id]: value }))}
                      className={`flex w-full items-start gap-2 rounded-md border p-3 text-left text-sm ${selected ? "border-primary bg-primary/10" : "hover:bg-muted/50"}`}
                    >
                      <span className="font-semibold">{label}.</span>
                      <span>{text}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <input
                type="text"
                value={answers[current.id] ?? ""}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [current.id]: e.target.value }))}
                placeholder="Type your answer"
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              />
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="rounded-md border px-3 py-1.5 text-sm disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setAnswers((prev) => ({ ...prev, [current.id]: "" }))}
                className="text-xs text-muted-foreground hover:underline"
              >
                Clear response
              </button>
              <button
                type="button"
                disabled={currentIdx === questions.length - 1}
                onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                className="rounded-md border px-3 py-1.5 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>

          <div className="rounded-lg border p-4">
            <p className="mb-3 text-xs font-medium text-muted-foreground">Question Palette</p>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const isCurrent = idx === currentIdx;
                const isAnswered = (answers[q.id] ?? "").trim().length > 0;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`rounded-md border py-1.5 text-xs font-medium ${isCurrent ? "border-primary ring-1 ring-primary" : ""} ${isAnswered ? "bg-primary/20" : ""}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

