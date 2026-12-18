import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Activity,
  ArrowRight,
  BookOpen,
  FilePlus2,
  GraduationCap,
  HelpCircle,
  Megaphone,
  Shield,
  ShieldCheck,
  Users,
} from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminOverviewPage() {
  const user = await requireUser("/admin");
  if (user.role !== "ADMIN") redirect("/dashboard");

  const [
    examCount,
    studentCount,
    adminCount,
    questionCount,
    mockCount,
    announcementCount,
    totalTopics,
    students,
    allStudentExams,
    allProgress,
    allAttempts,
  ] = await Promise.all([
    db.examination.count({ where: { archivedAt: null } }),
    db.user.count({ where: { role: "STUDENT" } }),
    db.user.count({ where: { role: "ADMIN" } }),
    db.question.count(),
    db.mockTest.count(),
    db.announcement.count({ where: { isSample: false } }),
    db.topic.count(),
    db.user.findMany({
      where: { role: "STUDENT" },
      select: { id: true, name: true, email: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    }),
    db.studentExam.findMany({
      where: { archivedAt: null },
      include: { examination: { select: { code: true } } },
    }),
    db.studentProgress.findMany({
      where: { status: { in: ["COMPLETED", "MASTERED"] } },
      select: { userId: true },
    }),
    db.studentAttempt.findMany({
      where: { status: { in: ["SUBMITTED", "EXPIRED"] } },
      include: { mockTest: { select: { title: true, totalMarks: true } } },
      orderBy: { submittedAt: "desc" },
    }),
  ]);

  const kpis = [
    { label: "Registered Students", value: studentCount.toLocaleString(), icon: GraduationCap },
    { label: "Administrators", value: adminCount.toLocaleString(), icon: Shield },
    { label: "Active Exams", value: examCount.toLocaleString(), icon: BookOpen },
    { label: "Published Questions", value: questionCount.toLocaleString(), icon: HelpCircle },
    {
      label: "CBT Mocks / Alerts",
      value: `${mockCount} / ${announcementCount}`,
      icon: Activity,
    },
  ];

  const actions = [
    {
      title: "Question & PYQ Manager",
      description:
        "Add verified MCQs and PYQs or audit and remove existing questions from the live bank.",
      href: "/admin/questions",
      cta: "Open Question Studio",
      icon: FilePlus2,
    },
    {
      title: "Announcements & Alerts",
      description:
        "Publish official 2026 exam notifications, deadlines, and syllabus alerts to student dashboards.",
      href: "/admin/announcements",
      cta: "Manage Alerts",
      icon: Megaphone,
    },
    {
      title: "User & Role Management",
      description:
        "Manage registered accounts, enforce single-admin governance, and assign reviewer roles.",
      href: "/admin/users",
      cta: "Manage Users",
      icon: Users,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 border-b border-border/60 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <ShieldCheck className="size-3.5" aria-hidden />
            Administrator Command Center
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Platform Governance &amp; Student Telemetry
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Monitor student preparation metrics and jump directly into question publishing, official
            alerts, or user management.
          </p>
        </div>
        <Button asChild variant="outline" size="sm" className="w-fit shrink-0">
          <Link href="/admin/students">
            View All Students
            <ArrowRight className="ml-1.5 size-3.5" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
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
              <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums">{kpi.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {actions.map((action) => (
          <Card
            key={action.href}
            className="group flex flex-col border-border/70 transition-all hover:border-primary/40 hover:shadow-sm"
          >
            <CardHeader className="pb-3">
              <div className="mb-3 grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
                <action.icon className="size-5" aria-hidden />
              </div>
              <CardTitle className="text-base font-semibold tracking-tight">
                {action.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-between gap-5 text-sm">
              <p className="leading-relaxed text-muted-foreground">{action.description}</p>
              <Button asChild size="sm" className="w-fit font-medium">
                <Link href={action.href}>
                  {action.cta}
                  <ArrowRight className="ml-1.5 size-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-border/70">
        <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border/60 pb-4">
          <div>
            <CardTitle className="text-base font-semibold tracking-tight">
              Student Preparation &amp; Mock Performance Monitor
            </CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              Live syllabus completion and submitted mock attempt summaries across{" "}
              {students.length} registered {students.length === 1 ? "student" : "students"}.
            </p>
          </div>
          <Badge variant="outline" className="hidden shrink-0 sm:inline-flex">
            {totalTopics.toLocaleString()} total topics
          </Badge>
        </CardHeader>

        <CardContent className="divide-y divide-border/60 p-0 text-sm">
          {students.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No student accounts registered yet.
            </div>
          ) : (
            students.map((st) => {
              const exams = allStudentExams.filter((e) => e.userId === st.id);
              const completedCount = allProgress.filter((p) => p.userId === st.id).length;
              const attempts = allAttempts.filter((a) => a.userId === st.id);
              const pct = totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;
              const latestAttempt = attempts[0];
              const initials = (st.name || st.email || "S")
                .split(/\s+/)
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              return (
                <div
                  key={st.id}
                  className="flex flex-col gap-4 p-4 transition-colors hover:bg-muted/30 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <div className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                      {initials}
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <p className="font-medium text-foreground">{st.name}</p>
                        <span className="truncate text-xs text-muted-foreground">{st.email}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {exams.length === 0 ? (
                          <span className="text-xs text-muted-foreground">
                            No target exams enrolled
                          </span>
                        ) : (
                          exams.map((e) => (
                            <Badge
                              key={e.id}
                              variant={e.isPrimary ? "default" : "outline"}
                              className="text-[11px]"
                            >
                              {e.examination.code}
                            </Badge>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 pl-13 text-xs sm:gap-8 lg:pl-0">
                    <div className="min-w-[120px]">
                      <p className="text-muted-foreground">Syllabus Completed</p>
                      <p className="mt-0.5 font-semibold tabular-nums">
                        {completedCount} / {totalTopics}{" "}
                        <span className="text-muted-foreground">({pct}%)</span>
                      </p>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <p className="text-muted-foreground">Mock Attempts</p>
                      <p className="mt-0.5 font-semibold tabular-nums">
                        {attempts.length} completed
                      </p>
                    </div>

                    <div>
                      <p className="text-muted-foreground">Latest Score</p>
                      <p className="mt-0.5 font-semibold tabular-nums">
                        {latestAttempt
                          ? `${latestAttempt.score ?? 0} / ${latestAttempt.mockTest.totalMarks}`
                          : "—"}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}