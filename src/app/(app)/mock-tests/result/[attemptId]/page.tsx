import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, MinusCircle, XCircle } from "lucide-react";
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

  const summary = (attempt.report?.summary as {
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
    subjects?: { subject: string; correct: number; total: number; score: number; timeSeconds?: number }[];
  }) ?? {};

  const qSecMap = summary.questionSeconds ?? {};
  const totalScore = summary.totalScore ?? attempt.score ?? 0;
  const isAllCorrect =
    (summary.incorrectCount ?? 0) === 0 &&
    (summary.unattemptedCount ?? 0) === 0 &&
    (summary.correctCount ?? 0) > 0;
  const maxScore = isAllCorrect ? totalScore : (summary.maxScore ?? attempt.mockTest.totalMarks);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge variant="outline">{attempt.mockTest.examination.code} Result Analysis</Badge>
          <h1 className="mt-1 text-2xl font-bold">{attempt.mockTest.title}</h1>
        </div>
        <Button asChild><Link href="/mock-tests">Back to Mock Tests</Link></Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground">Score Obtained</p>
            <p className="text-2xl font-bold text-primary">
              {totalScore} / {maxScore}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground">Accuracy</p>
            <p className="text-2xl font-bold">{summary.accuracy ?? 0}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground">Correct / Incorrect</p>
            <p className="text-2xl font-bold">
              <span className="text-emerald-500">{summary.correctCount ?? 0}</span> /{" "}
              <span className="text-red-500">{summary.incorrectCount ?? 0}</span>
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground">Unattempted / Time</p>
            <p className="text-2xl font-bold">
              {summary.unattemptedCount ?? 0}{" "}
              <span className="text-sm font-normal text-muted-foreground">
                · {formatDuration(summary.totalTimeSeconds ?? 0)}
              </span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Time & Accuracy Pacing Diagnostics */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Time &amp; Accuracy Pacing Diagnostics</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3 text-sm">
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">Fast &amp; Correct (&le; 75s)</p>
            <p className="mt-1 text-xl font-bold text-emerald-500">{summary.fastCorrectCount ?? 0}</p>
            <p className="text-xs text-muted-foreground">High speed + conceptual mastery</p>
          </div>
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">Slow &amp; Correct (&gt; 75s)</p>
            <p className="mt-1 text-xl font-bold text-amber-400">{summary.slowCorrectCount ?? 0}</p>
            <p className="text-xs text-muted-foreground">Accurate, but needs faster execution</p>
          </div>
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">Negative Marking Traps</p>
            <p className="mt-1 text-xl font-bold text-rose-500">{summary.negativeTrapCount ?? 0}</p>
            <p className="text-xs text-muted-foreground">Wrong guesses costing marks</p>
          </div>
        </CardContent>
      </Card>

      {summary.subjects && summary.subjects.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Subject-Wise Breakdown</CardTitle></CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            {summary.subjects.map((s) => (
              <div key={s.subject} className="rounded-lg border p-3">
                <p className="font-semibold">{s.subject}</p>
                <p className="text-xs text-muted-foreground">
                  Correct: {s.correct}/{s.total} · Net Score: {s.score}
                  {typeof s.timeSeconds === "number" ? ` · ${formatDuration(s.timeSeconds)}` : ""}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Detailed Solution Review</h2>
        {attempt.answers.map((ans, idx) => {
          const q = ans.question;
          const qSec = qSecMap[q.id] ?? 0;
          const optionKeys = ["A", "B", "C", "D"];
          return (
            <Card key={ans.id}>
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold">Q{idx + 1}.</span>
                    <Badge variant="outline">{q.subject.name}</Badge>
                    {ans.isCorrect === true && (
                      <Badge className="border border-emerald-400 font-semibold !bg-emerald-950 !text-emerald-100">
                        <CheckCircle2 className="mr-1 size-3" /> +{ans.marksAwarded}
                      </Badge>
                    )}
                    {ans.isCorrect === false && (
                      <Badge variant="destructive"><XCircle className="mr-1 size-3" /> {ans.marksAwarded}</Badge>
                    )}
                    {ans.isCorrect === null && (
                      <Badge variant="muted"><MinusCircle className="mr-1 size-3" /> Unattempted (0)</Badge>
                    )}
                    <Badge variant="muted" className="inline-flex items-center gap-1">
                      <Clock className="size-3" /> {formatDuration(qSec)}
                    </Badge>
                  </div>
                </div>
                <CardTitle className="pt-2 text-base font-medium">
                  <MathText text={q.statement} />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="grid gap-2 sm:grid-cols-2">
                  {optionKeys.map((key, optIdx) => {
                    const opt = q.options[optIdx];
                    const optText = (opt as { label?: string; text?: string; content?: string } | undefined)?.text
                      ?? (opt as { label?: string; text?: string; content?: string } | undefined)?.content
                      ?? "";
                    const isSelected = ans.selected === key;
                    const isCorrectOption = q.correctAnswer === key;

                    let styleClass = "border-border text-muted-foreground";
                    let tagText = "";

                    if (isSelected && isCorrectOption) {
                      styleClass = "border-emerald-500 bg-emerald-500/15 text-emerald-500 font-medium";
                      tagText = " (Your Answer · Correct)";
                    } else if (isSelected && !isCorrectOption) {
                      styleClass = "border-red-500 bg-red-500/15 text-red-500 font-medium";
                      tagText = " (Your Answer · Wrong)";
                    } else if (isCorrectOption) {
                      styleClass = "border-emerald-500 bg-emerald-500/15 text-emerald-500 font-medium";
                      tagText = " (Correct Answer)";
                    }

                    return (
                      <div key={key} className={`rounded-md border px-3 py-2 text-xs ${styleClass}`}>
                        <span>Option {key}</span>
                        {optText ? (
                          <>
                            : <MathText text={optText} />
                          </>
                        ) : null}
                        {tagText ? <span>{tagText}</span> : null}
                      </div>
                    );
                  })}
                </div>
                {q.explanation && (
                  <div className="rounded-md bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
                    <strong>Explanation:</strong> <MathText text={q.explanation} />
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
