"use client";
import { MathText } from "@/components/ui/math-text";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Clock, Flag, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface CbtQuestion {
  id: string;
  position: number;
  subjectName: string;
  statement: string;
  marks: number;
  negativeMarks: number;
  options: { label: string; text: string }[];
}

type AnsState = {
  selected: string | null;
  status: "NOT_VISITED" | "NOT_ANSWERED" | "ANSWERED" | "MARKED" | "ANSWERED_MARKED";
};

export function CbtExamClient({
  attemptId,
  title,
  examCode,
  deadlineIso,
  questions,
}: {
  attemptId: string;
  title: string;
  examCode: string;
  deadlineIso: string;
  questions: CbtQuestion[];
}) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnsState>>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(`cbt_attempt_${attemptId}`);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {}
      }
    }
    const init: Record<string, AnsState> = {};
    questions.forEach((q, idx) => {
      init[q.id] = { selected: null, status: idx === 0 ? "NOT_ANSWERED" : "NOT_VISITED" };
    });
    return init;
  });

  const [secondsLeft, setSecondsLeft] = useState(() =>
    Math.max(0, Math.floor((new Date(deadlineIso).getTime() - Date.now()) / 1000))
  );
  const [submitting, setSubmitting] = useState(false);
  const [questionSeconds, setQuestionSeconds] = useState<Record<string, number>>(() => {
    if (typeof window !== "undefined") {
      const savedTimes = localStorage.getItem(`cbt_times_${attemptId}`);
      if (savedTimes) {
        try {
          return JSON.parse(savedTimes);
        } catch {}
      }
    }
    return {};
  });

  useEffect(() => {
    localStorage.setItem(`cbt_times_${attemptId}`, JSON.stringify(questionSeconds));
  }, [attemptId, questionSeconds]);

  useEffect(() => {
    const activeQ = questions[currentIndex];
    if (!activeQ || submitting) return;
    const interval = window.setInterval(() => {
      setQuestionSeconds((prev) => ({
        ...prev,
        [activeQ.id]: (prev[activeQ.id] ?? 0) + 1,
      }));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [currentIndex, questions, submitting]);
  const submittedRef = useRef(false);
  const questionSecondsRef = useRef(questionSeconds);
  useEffect(() => {
    questionSecondsRef.current = questionSeconds;
  }, [questionSeconds]);

  useEffect(() => {
    localStorage.setItem(`cbt_attempt_${attemptId}`, JSON.stringify(answers));
  }, [attemptId, answers]);

  const submitExam = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      const res = await fetch("/api/mock-tests/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId, answers, questionSeconds: questionSecondsRef.current }),
      });
      if (res.ok) {
        localStorage.removeItem(`cbt_attempt_${attemptId}`); localStorage.removeItem(`cbt_times_${attemptId}`);
        router.replace(`/mock-tests/result/${attemptId}`);
        router.refresh();
      } else {
        submittedRef.current = false;
        setSubmitting(false);
      }
    } catch {
      submittedRef.current = false;
      setSubmitting(false);
    }
  }, [attemptId, answers, router]);

  useEffect(() => {
    const timer = setInterval(() => {
      const rem = Math.max(0, Math.floor((new Date(deadlineIso).getTime() - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem === 0) {
        clearInterval(timer);
        submitExam();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [deadlineIso, submitExam]);

  const currentQ = questions[currentIndex];
  const currentAns = answers[currentQ.id] ?? { selected: null, status: "NOT_ANSWERED" };

  function goToQuestion(idx: number) {
    const nextQ = questions[idx];
    if (!nextQ) return;
    setAnswers((prev) => {
      const existing = prev[nextQ.id];
      if (!existing || existing.status === "NOT_VISITED") {
        return { ...prev, [nextQ.id]: { selected: existing?.selected ?? null, status: "NOT_ANSWERED" } };
      }
      return prev;
    });
    setCurrentIndex(idx);
  }

  function selectOption(label: string) {
    setAnswers((prev) => {
      const wasMarked = prev[currentQ.id]?.status === "MARKED" || prev[currentQ.id]?.status === "ANSWERED_MARKED";
      return {
        ...prev,
        [currentQ.id]: { selected: label, status: wasMarked ? "ANSWERED_MARKED" : "ANSWERED" },
      };
    });
  }

  function toggleMarkForReview() {
    setAnswers((prev) => {
      const cur = prev[currentQ.id];
      const hasAns = !!cur?.selected;
      const isMarked = cur?.status === "MARKED" || cur?.status === "ANSWERED_MARKED";
      const nextStatus = isMarked
        ? hasAns ? "ANSWERED" : "NOT_ANSWERED"
        : hasAns ? "ANSWERED_MARKED" : "MARKED";
      return { ...prev, [currentQ.id]: { selected: cur?.selected ?? null, status: nextStatus } };
    });
  }

  function clearResponse() {
    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: { selected: null, status: "NOT_ANSWERED" },
    }));
  }

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-card p-4">
        <div>
          <Badge variant="outline" className="mb-1">{examCode} CBT Simulation</Badge>
          <h1 className="text-lg font-bold">{title}</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-2 rounded-md border px-3 py-1.5 font-mono text-sm font-bold ${secondsLeft < 120 ? "border-red-500 text-red-500" : ""}`}>
            <Clock className="size-4" />
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </div>
          <Button
            variant="destructive"
            disabled={submitting}
            onClick={() => {
              if (confirm("Submit your mock test now? You cannot change answers after submission.")) {
                submitExam();
              }
            }}
          >
            {submitting ? "Submitting..." : "Submit Test"}
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
        <Card>
          <CardHeader className="border-b pb-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Question {currentIndex + 1} of {questions.length} · <strong>{currentQ.subjectName}</strong></span>
              <span>+{currentQ.marks} / -{currentQ.negativeMarks} marks</span>
            </div>
            <CardTitle className="pt-2 text-base font-medium leading-relaxed">
              <MathText text={currentQ.statement} />
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div className="space-y-2.5">
              {currentQ.options.map((opt) => {
                const active = currentAns.selected === opt.label;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => selectOption(opt.label)}
                    className={`flex w-full items-center gap-3 rounded-lg border p-3.5 text-left text-sm transition-colors ${
                      active ? "border-primary bg-primary/10 font-medium" : "hover:bg-muted/50"
                    }`}
                  >
                    <span className={`flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${active ? "border-primary bg-primary text-primary-foreground" : ""}`}>
                      {opt.label}
                    </span>
                    <span><MathText text={opt.text} /></span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={toggleMarkForReview}>
                  <Flag className="mr-1.5 size-3.5" />
                  {currentAns.status === "MARKED" || currentAns.status === "ANSWERED_MARKED" ? "Unmark" : "Mark for Review"}
                </Button>
                <Button size="sm" variant="ghost" onClick={clearResponse} disabled={!currentAns.selected}>
                  <RotateCcw className="mr-1.5 size-3.5" /> Clear
                </Button>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={currentIndex === 0}
                  onClick={() => goToQuestion(currentIndex - 1)}
                >
                  <ChevronLeft className="mr-1 size-4" /> Previous
                </Button>
                <Button
                  size="sm"
                  disabled={currentIndex === questions.length - 1}
                  onClick={() => goToQuestion(currentIndex + 1)}
                >
                  Save &amp; Next <ChevronRight className="ml-1 size-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Question Palette</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const st = answers[q.id]?.status ?? "NOT_VISITED";
                let btnColor = "bg-muted text-muted-foreground";
                if (st === "ANSWERED") btnColor = "bg-emerald-600 text-white";
                else if (st === "ANSWERED_MARKED") btnColor = "bg-purple-600 text-white";
                else if (st === "MARKED") btnColor = "bg-amber-500 text-black";
                else if (st === "NOT_ANSWERED") btnColor = "bg-red-500/20 text-red-400 border border-red-500/40";

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => goToQuestion(idx)}
                    className={`flex h-9 items-center justify-center rounded-md text-xs font-bold ${btnColor} ${
                      idx === currentIndex ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5 border-t pt-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-2"><span className="size-3 rounded bg-emerald-600" /> Answered</div>
              <div className="flex items-center gap-2"><span className="size-3 rounded bg-amber-500" /> Marked for Review</div>
              <div className="flex items-center gap-2"><span className="size-3 rounded bg-purple-600" /> Answered &amp; Marked</div>
              <div className="flex items-center gap-2"><span className="size-3 rounded bg-red-500/30" /> Not Answered</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
