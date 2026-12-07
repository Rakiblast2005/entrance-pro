import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, FilePlus2, Megaphone, ShieldCheck, Users } from "lucide-react";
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

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="default" className="mb-1 inline-flex items-center gap-1">
          <ShieldCheck className="size-3.5" /> Administrator Command Center
        </Badge>
        <h1 className="text-2xl font-bold tracking-tight">Platform Governance &amp; Student Telemetry</h1>
        <p className="text-sm text-muted-foreground">
          Monitor student preparation metrics and jump directly into question publishing, official alerts, or user management.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card><CardContent className="pt-5"><p className="text-xs text-muted-foreground">Registered Students</p><p className="mt-1 text-2xl font-bold">{studentCount}</p></CardContent></Card>
        <Card><CardContent className="pt-5"><p className="text-xs text-muted-foreground">Administrators</p><p className="mt-1 text-2xl font-bold">{adminCount}</p></CardContent></Card>
        <Card><CardContent className="pt-5"><p className="text-xs text-muted-foreground">Active Exams</p><p className="mt-1 text-2xl font-bold">{examCount}</p></CardContent></Card>
        <Card><CardContent className="pt-5"><p className="text-xs text-muted-foreground">Published Questions</p><p className="mt-1 text-2xl font-bold">{questionCount}</p></CardContent></Card>
        <Card><CardContent className="pt-5"><p className="text-xs text-muted-foreground">CBT Mocks / Alerts</p><p className="mt-1 text-2xl font-bold">{mockCount} / {announcementCount}</p></CardContent></Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base"><FilePlus2 className="size-4 text-primary" /> Question &amp; PYQ Manager</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-muted-foreground">Add verified MCQs and PYQs or audit and remove existing questions from the live bank.</p>
            <Button asChild size="sm"><Link href="/admin/questions">Open Question Studio <ArrowRight className="ml-1 size-4" /></Link></Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base"><Megaphone className="size-4 text-primary" /> Announcements &amp; Alerts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-muted-foreground">Publish official 2026 exam notifications, deadlines, and syllabus alerts to student dashboards.</p>
            <Button asChild size="sm"><Link href="/admin/announcements">Manage Alerts <ArrowRight className="ml-1 size-4" /></Link></Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base"><Users className="size-4 text-primary" /> User &amp; Role Management</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-muted-foreground">Manage registered accounts, enforce single-admin governance, and assign reviewer roles.</p>
            <Button asChild size="sm"><Link href="/admin/users">Manage Users <ArrowRight className="ml-1 size-4" /></Link></Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Student Preparation &amp; Mock Performance Monitor</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {students.length === 0 ? (
            <p className="text-muted-foreground">No student accounts registered yet.</p>
          ) : (
            students.map((st) => {
              const exams = allStudentExams.filter((e) => e.userId === st.id);
              const completedCount = allProgress.filter((p) => p.userId === st.id).length;
              const attempts = allAttempts.filter((a) => a.userId === st.id);
              const pct = totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;
              const latestAttempt = attempts[0];

              return (
                <div key={st.id} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border p-3">
                  <div className="space-y-1">
                    <p className="font-medium">{st.name} <span className="text-xs text-muted-foreground">({st.email})</span></p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {exams.length === 0 ? (
                        <span className="text-xs text-muted-foreground">No target exams enrolled</span>
                      ) : (
                        exams.map((e) => (
                          <Badge key={e.id} variant={e.isPrimary ? "default" : "outline"}>
                            {e.examination.code}
                          </Badge>
                        ))
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <div>
                      <p className="text-muted-foreground">Syllabus Completed</p>
                      <p className="font-semibold">{completedCount} / {totalTopics} ({pct}%)</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Mock Attempts</p>
                      <p className="font-semibold">{attempts.length} completed</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Latest Score</p>
                      <p className="font-semibold">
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