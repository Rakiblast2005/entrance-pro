import { redirect } from "next/navigation";
import { AlertTriangle, CheckCircle2, ClipboardPlus, Layers } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MockBuilderQuestions, type BankQuestionOption } from "@/components/mock-builder-questions";

export default async function AdminMockBuilderPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string; err?: string }>;
}) {
  const user = await requireUser("/admin/mocks");
  if (user.role !== "ADMIN") redirect("/dashboard");

  const { created, err } = await searchParams;
  const [exams, mocks, bankQuestions] = await Promise.all([
    db.examination.findMany({ where: { archivedAt: null }, orderBy: { code: "asc" } }),
    db.mockTest.findMany({
      include: {
        examination: { select: { code: true } },
        _count: { select: { questions: true, attempts: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    db.question.findMany({
      include: { examination: { select: { code: true } }, subject: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 40,
    }),
  ]);

  const pickerOptions: BankQuestionOption[] = bankQuestions.map((q) => ({
    id: q.id,
    statement: q.statement,
    examCode: q.examination.code,
    subjectName: q.subject.name,
    difficulty: q.difficulty,
  }));

  const inputClass =
    "w-full rounded-lg border border-border/80 bg-background px-3 py-2 text-sm transition-colors focus:border-primary focus:outline-none";

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-border/60 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-0.5 text-xs font-medium text-primary">
            <Layers className="size-3.5" aria-hidden />
            CBT Test Series Authoring
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            CBT Mock Test Builder
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Create full-length, subject-wise, or PYQ-pattern CBT mock tests and assign questions
            from the Question Bank.
          </p>
        </div>
        <Badge variant="outline" className="w-fit shrink-0 tabular-nums">
          {mocks.length} active mocks
        </Badge>
      </div>

      {/* Banners */}
      {created === "1" && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>CBT Mock Test published and available for student attempts.</span>
        </div>
      )}
      {err && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
          <AlertTriangle className="size-4 shrink-0" />
          <span>Please provide a mock test title and target examination.</span>
        </div>
      )}

      {/* Builder Form */}
      <Card className="border-border/70">
        <CardHeader className="border-b border-border/60 pb-4">
          <CardTitle className="flex items-center gap-2 text-base font-semibold tracking-tight">
            <ClipboardPlus className="size-4 text-primary" aria-hidden />
            Create New CBT Mock Test
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-5">
          <form action="/api/admin/mocks" method="POST" className="space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                name="title"
                required
                placeholder="Mock Test Title (e.g. JEE Main 2026 Full Mock #1)"
                className={inputClass}
              />
              <select name="examinationId" required aria-label="Examination" className={inputClass}>
                {exams.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.code}
                  </option>
                ))}
              </select>
              <select name="category" aria-label="Category" className={inputClass}>
                <option value="FULL_LENGTH">FULL_LENGTH</option>
                <option value="SUBJECT">SUBJECT</option>
                <option value="CHAPTER">CHAPTER</option>
                <option value="TOPIC">TOPIC</option>
                <option value="PYQ_PATTERN">PYQ_PATTERN</option>
                <option value="IMPORTANT">IMPORTANT</option>
                <option value="DIFFICULT">DIFFICULT</option>
                <option value="SPEED">SPEED</option>
              </select>
              <input
                name="sectionName"
                defaultValue="Section A"
                placeholder="Section Name"
                className={inputClass}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs text-muted-foreground">
                <span>Duration (minutes)</span>
                <input
                  name="durationMinutes"
                  type="number"
                  min={5}
                  defaultValue={90}
                  className={inputClass}
                />
              </label>
              <label className="space-y-1 text-xs text-muted-foreground">
                <span>Total Marks</span>
                <input
                  name="totalMarks"
                  type="number"
                  min={1}
                  defaultValue={120}
                  className={inputClass}
                />
              </label>
            </div>

            <MockBuilderQuestions questions={pickerOptions} />

            <Button type="submit" className="font-medium">
              Publish CBT Mock Test
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Active Mocks */}
      <Card className="border-border/70">
        <CardHeader className="border-b border-border/60 pb-4">
          <CardTitle className="text-base font-semibold tracking-tight">
            Active &amp; Seeded Mock Tests
          </CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border/60 p-0 text-sm">
          {mocks.map((m) => (
            <div
              key={m.id}
              className="flex flex-wrap items-center justify-between gap-3 p-4 transition-colors hover:bg-muted/30"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="font-mono text-[11px]">
                    {m.examination.code}
                  </Badge>
                  <Badge variant="default" className="text-[11px]">
                    {m.category}
                  </Badge>
                  <span className="font-semibold text-foreground">{m.title}</span>
                </div>
                <p className="text-xs tabular-nums text-muted-foreground">
                  {m.durationMinutes} mins · {m.totalMarks} marks · {m._count.questions} questions ·{" "}
                  {m._count.attempts} attempts
                </p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}