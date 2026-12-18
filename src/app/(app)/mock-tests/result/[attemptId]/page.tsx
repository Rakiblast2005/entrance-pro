import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, MinusCircle, XCircle } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MathText } from "@/components/ui/math-text";

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return mins > 0 ? `${mins}m ${rem}s` : `${rem}s`;
}

export default async function MockResultPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const user = await requireUser("/mock-tests");
  const { attemptId } = await params;

  const attempt = await db.studentAttempt.findUnique({
    where: { id: attemptId },
    include: {
      mockTest: { include: { examination: { select: { code: true } } } },
      answers: {
        include: {
          question: {
            include: {
              subject: { select: { name: true } },
              options: { orderBy: { position: "asc" } },
            },
          },
        },
      },
      report: true,
    },
  });

  if (!attempt || attempt.userId !== user.id) notFound();

  const summary =
    (attempt.report?.summary as {
      totalScore?: number;
      maxScore?: number;
      correctCount?: number;
      incorrectCount?: number;
      unattemptedCount?: number;
      accuracy?: number;
      totalTimeSeconds?: number;
      fastCorrectCount?: number;
      slowCorrectCount?: number;
      negativeTrapCount?: number;
      questionSeconds?: Record<string, number>;
      subjects?: {
        subject: string;
        correct: number;
        total: number;
        score: number;
        timeSeconds?: number;
      }[];
    }) ?? {};

  const qSecMap = summary.questionSeconds ?? {};
  const totalScore = summary.totalScore ?? attempt.score ?? 0;
  const isAllCorrect =
    (summary.incorrectCount ?? 0) === 0 &&
    (summary.unattemptedCount ?? 0) === 0 &&
    (summary.correctCount ?? 0) > 0;
  const maxScore = isAllCorrect
    ? totalScore
    : (summary.maxScore ?? attempt.mockTest.totalMarks);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-border/60 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <Badge variant="outline" className="font-mono text-[11px]">
            {attempt.mockTest.examination.code} · Result Analysis
          </Badge>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {attempt.mockTest.title}
          </h1>
        </div>
        <Button variant="outline" asChild className="w-fit shrink-0">
          <Link href="/mock-tests">
            <ArrowLeft className="mr-1.5 size-4" />
            Back to Mock Tests
          </Link>
        </Button>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/70">
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground">Score Obtained</p>
            <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-primary">
              {totalScore}{" "}
              <span className="text-base font-normal text-muted-foreground">/ {maxScore}</span>
            </p>
          </CardContent>
        </Card>
        <Card className="border-border/70">
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground">Accuracy</p>
            <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums">
              {summary.accuracy ?? 0}%
            </p>
          </CardContent>
        </Card>
        <Card className="border-border/70">
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground">Correct / Incorrect</p>
            <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums">
              <span className="text-emerald-600 dark:text-emerald-400">
                {summary.correctCount ?? 0}
              </span>{" "}
              <span className="text-muted-foreground">/</span>{" "}
              <span className="text-rose-600 dark:text-rose-400">
                {summary.incorrectCount ?? 0}
              </span>
            </p>
          </CardContent>
        </Card>
        <Card className="border-border/70">
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground">Unattempted / Time</p>
            <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums">
              {summary.unattemptedCount ?? 0}{" "}
              <span className="text-sm font-normal text-muted-foreground">
                · {formatDuration(summary.totalTimeSeconds ?? 0)}
              </span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Pacing Diagnostics */}
      <Card className="border-border/70">
        <CardHeader className="border-b border-border/60 pb-4">
          <CardTitle className="text-base font-semibold tracking-tight">
            Time &amp; Accuracy Pacing Diagnostics
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 pt-4 text-sm sm:grid-cols-3">
          <div className="rounded-xl border border-border/70 bg-muted/20 p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Fast &amp; Correct (&le; 75s)
            </p>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {summary.fastCorrectCount ?? 0}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">High speed + conceptual mastery</p>
          </div>
          <div className="rounded-xl border border-border/70 bg-muted/20 p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Slow &amp; Correct (&gt; 75s)
            </p>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-amber-500">
              {summary.slowCorrectCount ?? 0}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Accurate, but needs faster execution
            </p>
          </div>
          <div className="rounded-xl border border-border/70 bg-muted/20 p-4">
            <p className="text-xs font-medium text-muted-foreground">Negative Marking Traps</p>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-rose-600 dark:text-rose-400">
              {summary.negativeTrapCount ?? 0}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Wrong guesses costing marks</p>
          </div>
        </CardContent>
      </Card>

      {/* Subject Breakdown */}
      {summary.subjects && summary.subjects.length > 0 && (
        <Card className="border-border/70">
          <CardHeader className="border-b border-border/60 pb-4">
            <CardTitle className="text-base font-semibold tracking-tight">
              Subject-Wise Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 pt-4 sm:grid-cols-3">
            {summary.subjects.map((s) => (
              <div
                key={s.subject}
                className="rounded-xl border border-border/70 bg-muted/20 p-4"
              >
                <p className="font-semibold text-foreground">{s.subject}</p>
                <p className="mt-1 text-xs tabular-nums text-muted-foreground">
                  Correct: {s.correct}/{s.total} · Net Score: {s.score}
                  {typeof s.timeSeconds === "number"
                    ? ` · ${formatDuration(s.timeSeconds)}`
                    : ""}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Solution Review */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight">Detailed Solution Review</h2>
          <span className="text-xs text-muted-foreground tabular-nums">
            {attempt.answers.length} questions
          </span>
        </div>

        {attempt.answers.map((ans, idx) => {
          const q = ans.question;
          const qSec = qSecMap[q.id] ?? 0;
          const optionKeys = ["A", "B", "C", "D"];
          return (
            <Card key={ans.id} className="border-border/70">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold tabular-nums">Q{idx + 1}.</span>
                    <Badge variant="outline">{q.subject.name}</Badge>
                    {ans.isCorrect === true && (
                      <Badge className="border border-emerald-400/60 font-semibold !bg-emerald-950 !text-emerald-100">
                        <CheckCircle2 className="mr-1 size-3" /> +{ans.marksAwarded}
                      </Badge>
                    )}
                    {ans.isCorrect === false && (
                      <Badge variant="destructive">
                        <XCircle className="mr-1 size-3" /> {ans.marksAwarded}
                      </Badge>
                    )}
                    {ans.isCorrect === null && (
                      <Badge variant="muted">
                        <MinusCircle className="mr-1 size-3" /> Unattempted (0)
                      </Badge>
                    )}
                    <Badge variant="muted" className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="size-3" /> {formatDuration(qSec)}
                    </Badge>
                  </div>
                </div>
                <CardTitle className="pt-2.5 text-base font-medium leading-relaxed">
                  <MathText text={q.statement} />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="grid gap-2 sm:grid-cols-2">
                  {optionKeys.map((key, optIdx) => {
                    const opt = q.options[optIdx];
                    const optText =
                      (opt as { label?: string; text?: string; content?: string } | undefined)
                        ?.text ??
                      (opt as { label?: string; text?: string; content?: string } | undefined)
                        ?.content ??
                      "";
                    const isSelected = ans.selected === key;
                    const isCorrectOption = q.correctAnswer === key;

                    let styleClass = "border-border text-muted-foreground";
                    let tagText = "";

                    if (isSelected && isCorrectOption) {
                      styleClass =
                        "border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-medium";
                      tagText = " (Your Answer · Correct)";
                    } else if (isSelected && !isCorrectOption) {
                      styleClass =
                        "border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-400 font-medium";
                      tagText = " (Your Answer · Wrong)";
                    } else if (isCorrectOption) {
                      styleClass =
                        "border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-medium";
                      tagText = " (Correct Answer)";
                    }

                    return (
                      <div
                        key={key}
                        className={`rounded-lg border px-3.5 py-2.5 text-xs ${styleClass}`}
                      >
                        <span className="font-semibold">Option {key}</span>
                        {optText ? (
                          <>
                            : <MathText text={optText} />
                          </>
                        ) : null}
                        {tagText ? <span className="ml-1">{tagText}</span> : null}
                      </div>
                    );
                  })}
                </div>
                {q.explanation && (
                  <div className="rounded-lg border border-border/60 bg-muted/40 p-3.5 text-xs leading-relaxed text-muted-foreground">
                    <strong className="text-foreground">Explanation:</strong>{" "}
                    <MathText text={q.explanation} />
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