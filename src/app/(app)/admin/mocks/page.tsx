import { redirect } from "next/navigation";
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

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="default" className="mb-1">CBT Test Series Authoring</Badge>
        <h1 className="text-2xl font-bold tracking-tight">CBT Mock Test Builder ({mocks.length})</h1>
        <p className="text-sm text-muted-foreground">
          Create full-length, subject-wise, or PYQ-pattern CBT mock tests and assign questions from the Question Bank.
        </p>
      </div>

      {created === "1" && (
        <div className="rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-400">
          CBT Mock Test published and available for student attempts.
        </div>
      )}
      {err && (
        <div className="rounded-md border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-400">
          Please provide a mock test title and target examination.
        </div>
      )}

      <Card>
        <CardHeader><CardTitle className="text-base">Create New CBT Mock Test</CardTitle></CardHeader>
        <CardContent>
          <form action="/api/admin/mocks" method="POST" className="space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                name="title"
                required
                placeholder="Mock Test Title (e.g. JEE Main 2026 Full Mock #1)"
                className="rounded-md border bg-background px-3 py-2"
              />
              <select name="examinationId" required className="rounded-md border bg-background px-3 py-2">
                {exams.map((e) => (
                  <option key={e.id} value={e.id}>{e.code}</option>
                ))}
              </select>
              <select name="category" className="rounded-md border bg-background px-3 py-2">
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
                className="rounded-md border bg-background px-3 py-2"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                name="durationMinutes"
                type="number"
                min={5}
                defaultValue={90}
                className="rounded-md border bg-background px-3 py-2"
              />
              <input
                name="totalMarks"
                type="number"
                min={1}
                defaultValue={120}
                className="rounded-md border bg-background px-3 py-2"
              />
            </div>

            <MockBuilderQuestions questions={pickerOptions} />

            <Button type="submit">Publish CBT Mock Test</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Active & Seeded Mock Tests</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          {mocks.map((m) => (
            <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{m.examination.code}</Badge>
                  <Badge variant="default">{m.category}</Badge>
                  <span className="font-semibold">{m.title}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {m.durationMinutes} mins · {m.totalMarks} marks · {m._count.questions} questions · {m._count.attempts} attempts
                </p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}