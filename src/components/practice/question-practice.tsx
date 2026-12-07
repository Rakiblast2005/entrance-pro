"use client";
import { MathText } from "@/components/ui/math-text";

import { useState, useMemo } from "react";
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface PracticeQuestion {
  id: string;
  examCode: string;
  subjectName: string;
  statement: string;
  difficulty: string;
  correctAnswer: string;
  explanation: string | null;
  marks: number;
  negativeMarks: number;
  isSample: boolean;
  options: { label: string; text: string }[];
}

export function QuestionPractice({ questions }: { questions: PracticeQuestion[] }) {
  const [subjectFilter, setSubjectFilter] = useState("ALL");
  const [difficultyFilter, setDifficultyFilter] = useState("ALL");
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const subjects = useMemo(() => {
    const s = new Set<string>();
    questions.forEach((q) => s.add(q.subjectName));
    return ["ALL", ...Array.from(s)];
  }, [questions]);

  const filtered = useMemo(() => {
    return questions.filter((q) => {
      if (subjectFilter !== "ALL" && q.subjectName !== subjectFilter) return false;
      if (difficultyFilter !== "ALL" && q.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [questions, subjectFilter, difficultyFilter]);

  const summary = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    for (const q of filtered) {
      if (revealed[q.id] && selectedAnswers[q.id]) {
        attempted++;
        if (selectedAnswers[q.id] === q.correctAnswer) correct++;
      }
    }
    return { attempted, correct };
  }, [filtered, revealed, selectedAnswers]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-card p-4">
        <div className="flex flex-wrap gap-2">
          {subjects.map((sub) => (
            <Button
              key={sub}
              size="sm"
              variant={subjectFilter === sub ? "default" : "outline"}
              onClick={() => setSubjectFilter(sub)}
            >
              {sub === "ALL" ? "All Subjects" : sub}
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <select
            aria-label="Filter by difficulty"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="rounded-md border bg-background px-2.5 py-1.5 text-xs font-medium"
          >
            <option value="ALL">All Difficulties</option>
            <option value="EASY">Easy</option>
            <option value="MEDIUM">Medium</option>
            <option value="HARD">Hard</option>
          </select>
          <Badge variant="muted">
            Session Score: {summary.correct}/{summary.attempted}
          </Badge>
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((q, index) => {
          const picked = selectedAnswers[q.id];
          const isChecked = !!revealed[q.id];
          const isCorrect = picked === q.correctAnswer;

          return (
            <Card key={q.id}>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-muted-foreground">Q{index + 1}.</span>
                    <Badge variant="outline">{q.examCode}</Badge>
                    <Badge variant="outline">{q.subjectName}</Badge>
                    <Badge variant="muted">{q.difficulty}</Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    +{q.marks} / -{q.negativeMarks} marks
                  </span>
                </div>
                <CardTitle className="pt-2 text-base font-medium leading-relaxed">
                  <MathText text={q.statement} />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt) => {
                    const isSelected = picked === opt.label;
                    const isRightOption = opt.label === q.correctAnswer;

                    let style = "border-border hover:bg-muted/50";
                    if (isChecked) {
                      if (isRightOption) style = "border-emerald-500 bg-emerald-500/10 text-emerald-400";
                      else if (isSelected) style = "border-red-500 bg-red-500/10 text-red-400";
                    } else if (isSelected) {
                      style = "border-primary bg-primary/10";
                    }

                    return (
                      <button
                        key={opt.label}
                        type="button"
                        disabled={isChecked}
                        onClick={() => setSelectedAnswers((p) => ({ ...p, [q.id]: opt.label }))}
                        className={`flex items-center gap-3 rounded-md border p-3 text-left text-sm transition-colors ${style}`}
                      >
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold">
                          {opt.label}
                        </span>
                        <span><MathText text={opt.text} /></span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-2">
                  {!isChecked ? (
                    <Button
                      size="sm"
                      disabled={!picked}
                      onClick={() => setRevealed((p) => ({ ...p, [q.id]: true }))}
                    >
                      <HelpCircle className="mr-1.5 size-4" /> Check Answer
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setRevealed((p) => ({ ...p, [q.id]: false }));
                        setSelectedAnswers((p) => {
                          const next = { ...p };
                          delete next[q.id];
                          return next;
                        });
                      }}
                    >
                      <RotateCcw className="mr-1.5 size-4" /> Retry Question
                    </Button>
                  )}
                </div>

                {isChecked && (
                  <div
                    className={`rounded-md border p-3 text-sm ${
                      isCorrect
                        ? "border-emerald-500/30 bg-emerald-500/10"
                        : "border-amber-500/30 bg-amber-500/10"
                    }`}
                  >
                    <p className="flex items-center gap-1.5 font-semibold">
                      {isCorrect ? (
                        <><CheckCircle2 className="size-4 text-emerald-500" /> Correct! ({q.correctAnswer})</>
                      ) : (
                        <><XCircle className="size-4 text-red-500" /> Incorrect — Correct Answer: {q.correctAnswer}</>
                      )}
                    </p>
                    {q.explanation && (
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                        <MathText text={q.explanation} />
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

