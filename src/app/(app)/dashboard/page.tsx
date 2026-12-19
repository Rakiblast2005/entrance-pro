import { redirect } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  Gauge,
  Plus,
  Sparkles,
  Target,
} from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { getStreak } from "@/lib/streak";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  if (user.role === "ADMIN") redirect("/admin");

  const streak = await getStreak(user.id);

  const [enrollments, completedTopics, totalTopics, attempts, wrongCount, announcements] =
    await Promise.all([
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

  const syllabusPct =
    totalTopics > 0
      ? Math.min(100, Math.round((completedTopics / Math.max(34, totalTopics / 30)) * 100))
      : 0;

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

  const kpis = [
    {
      label: "Exam Readiness Index",
      value: `${readinessScore}%`,
      sub: "Weighted syllabus & mock accuracy",
      valueClass: "text-primary",
      icon: Gauge,
      progress: readinessScore,
    },
    {
      label: "Topics Mastered / Completed",
      value: `${completedTopics}`,
      suffix: `/ ${totalTopics}`,
      sub: `Syllabus progress (${syllabusPct}%)`,
      valueClass: "text-foreground",
      icon: BookOpenCheck,
    },
    {
      label: "Mock Test Accuracy",
      value: `${avgAccuracy}%`,
      sub: `${attempts.length} completed mock test${attempts.length === 1 ? "" : "s"}`,
      valueClass: "text-emerald-600 dark:text-emerald-400",
      icon: Target,
    },
    {
      label: "Mistakes to Review",
      value: `${wrongCount}`,
      subHref: "/mistakes",
      subLabel: "Open Mistake Notebook",
      valueClass: "text-amber-600 dark:text-amber-400",
      icon: Flame,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-border/60 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-0.5 text-xs font-medium text-primary">
            <CheckCircle2 className="size-3.5" aria-hidden />
            Student Workspace
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome back, {user.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            Your live exam readiness, mock accuracy, and daily action items.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button asChild className="font-medium shadow-xs">
            <Link href="/mock-tests">
              Take CBT Mock Test
              <ArrowRight className="ml-1.5 size-4" />
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/syllabus">Continue Studying</Link>
          </Button>
        </div>
      </div>

      {/* Study Streak */}
      <Card className="border-border/70">
        <CardContent className="flex items-center gap-4 p-5">
          <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Flame className="size-6" aria-hidden />
          </div>
          <div>
            <p className="text-2xl font-bold tracking-tight tabular-nums">
              {streak.current} day{streak.current === 1 ? "" : "s"} streak
            </p>
            <p className="text-xs text-muted-foreground">
              Longest: {streak.longest} day{streak.longest === 1 ? "" : "s"} ·{" "}
              {streak.studiedToday
                ? "You have studied today"
                : "Mark a topic in your syllabus today to keep it going"}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <Card
            key={kpi.label}
            className="border-border/70 transition-colors hover:border-primary/40"
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-muted-foreground">{kpi.label}</p>
                <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <kpi.icon className="size-4" aria-hidden />
                </div>
              </div>
              <p className={`mt-3 text-3xl font-bold tracking-tight tabular-nums ${kpi.valueClass}`}>
                {kpi.value}
                {kpi.suffix ? (
                  <span className="ml-1.5 text-base font-normal text-muted-foreground">
                    {kpi.suffix}
                  </span>
                ) : null}
              </p>
              {typeof kpi.progress === "number" ? (
                <Progress value={kpi.progress} className="mt-3 h-2" />
              ) : kpi.subHref ? (
                <Link
                  href={kpi.subHref}
                  className="mt-2.5 inline-flex items-center text-xs font-medium text-primary hover:underline"
                >
                  {kpi.subLabel}
                  <ArrowRight className="ml-1 size-3" />
                </Link>
              ) : (
                <p className="mt-2.5 text-xs text-muted-foreground">{kpi.sub}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Target Exams & Recent Mocks */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="flex flex-col border-border/70">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 pb-4">
            <CardTitle className="text-base font-semibold tracking-tight">
              Target Examinations
            </CardTitle>
            <Link
              href="/explore"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <Plus className="size-3.5" />
              Add Exam
            </Link>
          </CardHeader>
          <CardContent className="flex-1 space-y-3 pt-4">
            {enrollments.length === 0 ? (
              <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                No target exams enrolled yet.{" "}
                <Link href="/explore" className="font-medium text-primary underline">
                  Browse exams
                </Link>{" "}
                to set your targets.
              </div>
            ) : (
              enrollments.map((en) => (
                <div
                  key={en.id}
                  className="flex flex-col gap-3 rounded-lg border border-border/70 p-3.5 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className="font-mono text-[11px]">
                        {en.examination.code}
                      </Badge>
                      {en.isPrimary && (
                        <Badge variant="default" className="text-[11px]">
                          Primary Target
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm font-medium">{en.examination.name}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button size="sm" variant="outline" asChild>
                      <Link href={`/syllabus?exam=${en.examination.slug}`}>Syllabus</Link>
                    </Button>
                    <Button size="sm" asChild>
                      <Link href={`/practice?exam=${en.examination.slug}`}>Practice</Link>
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="flex flex-col border-border/70">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 pb-4">
            <CardTitle className="flex items-center gap-2 text-base font-semibold tracking-tight">
              <ClipboardCheck className="size-4 text-primary" aria-hidden />
              Recent CBT Mock Performance
            </CardTitle>
            {attempts.length > 0 && (
              <Link href="/mock-tests" className="text-xs font-medium text-primary hover:underline">
                All mocks
              </Link>
            )}
          </CardHeader>
          <CardContent className="flex-1 space-y-3 pt-4">
            {attempts.length === 0 ? (
              <div className="space-y-3 rounded-lg border border-dashed p-6 text-center">
                <p className="text-sm text-muted-foreground">
                  Take your first 2026 Full-Length Mock Test to benchmark your rank readiness and
                  negative-marking accuracy.
                </p>
                <Button size="sm" asChild>
                  <Link href="/mock-tests">Launch Mock Test</Link>
                </Button>
              </div>
            ) : (
              attempts.map((a) => (
                <div
                  key={a.id}
                  className="flex flex-col gap-3 rounded-lg border border-border/70 p-3.5 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{a.mockTest.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {a.mockTest.examination.code} ·{" "}
                      {a.submittedAt ? new Date(a.submittedAt).toLocaleDateString() : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge variant="muted" className="tabular-nums">
                      {a.score ?? 0} / {a.mockTest.totalMarks}
                    </Badge>
                    <Button size="sm" variant="outline" asChild>
                      <Link href={`/mock-tests/result/${a.id}`}>Review</Link>
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Daily Revision Queue */}
      <Card className="border-border/70">
        <CardHeader className="border-b border-border/60 pb-4">
          <CardTitle className="text-base font-semibold tracking-tight">
            Daily Targeted Revision Queue
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 pt-4 text-sm sm:grid-cols-3">
          <div className="flex flex-col justify-between rounded-xl border border-border/70 bg-muted/20 p-4">
            <div>
              <span className="inline-flex size-6 items-center justify-center rounded-md bg-primary/10 text-xs font-bold text-primary">
                1
              </span>
              <p className="mt-2.5 font-semibold">Clear Mistake Notebook ({wrongCount})</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Re-attempt incorrect mock and practice questions before moving to new chapters.
              </p>
            </div>
            <Button size="sm" variant="outline" className="mt-4 w-fit" asChild>
              <Link href="/mistakes">Review Mistakes</Link>
            </Button>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-border/70 bg-muted/20 p-4">
            <div>
              <span className="inline-flex size-6 items-center justify-center rounded-md bg-primary/10 text-xs font-bold text-primary">
                2
              </span>
              <p className="mt-2.5 font-semibold">Solve Verified 2025–26 PYQs</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Practice KaTeX-rendered Physics, Chemistry, and Maths questions with step-by-step
                solutions.
              </p>
            </div>
            <Button size="sm" variant="outline" className="mt-4 w-fit" asChild>
              <Link href="/practice">Open Question Bank</Link>
            </Button>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-border/70 bg-muted/20 p-4">
            <div>
              <span className="inline-flex size-6 items-center justify-center rounded-md bg-primary/10 text-xs font-bold text-primary">
                3
              </span>
              <p className="mt-2.5 font-semibold">Timed CBT Pacing Benchmark</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Track per-question speed and eliminate negative-marking traps in a live CBT
                simulation.
              </p>
            </div>
            <Button size="sm" className="mt-4 w-fit" asChild>
              <Link href="/mock-tests">Start CBT Mock</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Announcements */}
      {announcements.length > 0 && (
        <Card className="border-border/70">
          <CardHeader className="border-b border-border/60 pb-4">
            <CardTitle className="flex items-center gap-2 text-base font-semibold tracking-tight">
              <Sparkles className="size-4 text-amber-500" aria-hidden />
              Verified 2026 Exam Pattern &amp; Strategy Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            {announcements.map((ann) => (
              <div
                key={ann.id}
                className="rounded-lg border border-border/70 bg-muted/30 p-3.5 text-xs"
              >
                <p className="font-semibold text-foreground">{ann.title}</p>
                <p className="mt-1 leading-relaxed text-muted-foreground">{ann.body}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
