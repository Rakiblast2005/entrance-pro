import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  if (user.role === "ADMIN") redirect("/admin");

  const [enrollments, completedTopics, totalTopics, attempts, wrongCount, announcements] = await Promise.all([
    db.studentExam.findMany({
      where: { userId: user.id, archivedAt: null },
      include: { examination: true },
      orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
    }),
    db.studentProgress.count({
      where: { userId: user.id, status: { in: ["COMPLETED", "MASTERED"] } },
    }),
    db.topic.count(),
    db.studentAttempt.findMany({
      where: { userId: user.id, status: { in: ["SUBMITTED", "EXPIRED"] } },
      include: {
        mockTest: { include: { examination: { select: { code: true } } } },
        report: true,
      },
      orderBy: { submittedAt: "desc" },
      take: 5,
    }),
    db.studentAnswer.count({
      where: { attempt: { userId: user.id }, isCorrect: false },
    }),
    db.announcement.findMany({
      orderBy: { createdAt: "desc" },
      take: 2,
    }),
  ]);

  const syllabusPct = totalTopics > 0 ? Math.min(100, Math.round((completedTopics / Math.max(34, totalTopics / 30)) * 100)) : 0;

  let totalAccuracy = 0;
  let accuracySamples = 0;
  for (const a of attempts) {
    const sum = a.report?.summary as { accuracy?: number } | null;
    if (typeof sum?.accuracy === "number") {
      totalAccuracy += sum.accuracy;
      accuracySamples++;
    }
  }
  const avgAccuracy = accuracySamples > 0 ? Math.round(totalAccuracy / accuracySamples) : 0;
  const readinessScore = Math.min(100, Math.round(syllabusPct * 0.5 + avgAccuracy * 0.5));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Welcome back, {user.name}</h1>
          <p className="text-sm text-muted-foreground">
            Your live exam readiness, mock accuracy, and daily action items.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild><Link href="/mock-tests">Take CBT Mock Test</Link></Button>
          <Button variant="outline" asChild><Link href="/syllabus">Continue Studying</Link></Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs font-medium text-muted-foreground">Exam Readiness Index</p>
            <p className="mt-1 text-3xl font-bold text-primary">{readinessScore}%</p>
            <Progress value={readinessScore} className="mt-3 h-2" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs font-medium text-muted-foreground">Topics Mastered / Completed</p>
            <p className="mt-1 text-3xl font-bold">
              {completedTopics} <span className="text-base font-normal text-muted-foreground">/ {totalTopics}</span>
            </p>
            <p className="mt-2 text-xs text-muted-foreground">Syllabus progress ({syllabusPct}%)</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs font-medium text-muted-foreground">Mock Test Accuracy</p>
            <p className="mt-1 text-3xl font-bold text-emerald-500">{avgAccuracy}%</p>
            <p className="mt-2 text-xs text-muted-foreground">{attempts.length} completed mock test(s)</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs font-medium text-muted-foreground">Mistakes to Review</p>
            <p className="mt-1 text-3xl font-bold text-amber-500">{wrongCount}</p>
            <Link href="/mistakes" className="mt-2 inline-flex items-center text-xs text-primary hover:underline">
              Open Mistake Notebook <ArrowRight className="ml-1 size-3" />
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Target Examinations</CardTitle>
              <Link href="/explore" className="text-xs text-primary hover:underline">+ Add Exam</Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {enrollments.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No target exams enrolled yet. <Link href="/explore" className="text-primary underline">Browse exams</Link> to set your targets.
              </p>
            ) : (
              enrollments.map((en) => (
                <div key={en.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{en.examination.code}</Badge>
                      {en.isPrimary && <Badge variant="default">Primary Target</Badge>}
                    </div>
                    <p className="mt-1 text-sm font-medium">{en.examination.name}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" asChild><Link href={`/syllabus?exam=${en.examination.slug}`}>Syllabus</Link></Button>
                    <Button size="sm" asChild><Link href={`/practice?exam=${en.examination.slug}`}>Practice</Link></Button> </div> </div> )) )} </CardContent> </Card>  <Card> <CardHeader className="pb-3"> <CardTitle className="text-base">Recent CBT Mock Performance</CardTitle> </CardHeader> <CardContent className="space-y-3"> {attempts.length === 0 ? ( <div className="space-y-3 py-4 text-center"> <p className="text-sm text-muted-foreground"> Take your first 2026 Full-Length Mock Test to benchmark your rank readiness and negative-marking accuracy. </p> <Button size="sm" asChild><Link href="/mock-tests">Launch Mock Test</Link></Button> </div> ) : ( attempts.map((a) => ( <div key={a.id} className="flex items-center justify-between rounded-lg border p-3"> <div> <p className="text-sm font-medium">{a.mockTest.title}</p> <p className="text-xs text-muted-foreground"> {a.mockTest.examination.code} · {a.submittedAt ? new Date(a.submittedAt).toLocaleDateString() : ""} </p> </div> <div className="flex items-center gap-2"> <Badge variant="muted">{a.score ?? 0} / {a.mockTest.totalMarks}</Badge> <Button size="sm" variant="outline" asChild><Link href={`/mock-tests/result/${a.id}`}>Review</Link></Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Daily Targeted Revision Queue</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3 text-sm">
          <div className="flex flex-col justify-between rounded-lg border p-3">
            <div>
              <p className="font-medium">1. Clear Mistake Notebook ({wrongCount})</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Re-attempt incorrect mock and practice questions before moving to new chapters.
              </p>
            </div>
            <Button size="sm" variant="outline" className="mt-3 w-fit" asChild>
              <Link href="/mistakes">Review Mistakes</Link>
            </Button>
          </div>
          <div className="flex flex-col justify-between rounded-lg border p-3">
            <div>
              <p className="font-medium">2. Solve Verified 2025–26 PYQs</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Practice KaTeX-rendered Physics, Chemistry, and Maths questions with step-by-step solutions.
              </p>
            </div>
            <Button size="sm" variant="outline" className="mt-3 w-fit" asChild>
              <Link href="/practice">Open Question Bank</Link>
            </Button>
          </div>
          <div className="flex flex-col justify-between rounded-lg border p-3">
            <div>
              <p className="font-medium">3. Timed CBT Pacing Benchmark</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Track per-question speed and eliminate negative-marking traps in a live CBT simulation.
              </p>
            </div>
            <Button size="sm" className="mt-3 w-fit" asChild>
              <Link href="/mock-tests">Start CBT Mock</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {announcements.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="size-4 text-amber-500" /> Verified 2026 Exam Pattern &amp; Strategy Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {announcements.map((ann) => (
              <div key={ann.id} className="rounded-md border bg-muted/30 p-3 text-xs">
                <p className="font-semibold text-foreground">{ann.title}</p>
                <p className="mt-1 text-muted-foreground">{ann.body}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
