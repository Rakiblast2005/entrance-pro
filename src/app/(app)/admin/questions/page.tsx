import { redirect } from "next/navigation";
import { CheckCircle2, FileJson, FilePlus2, ListChecks, Trash2, AlertTriangle } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MathText } from "@/components/ui/math-text";

const SAMPLE_BULK_JSON = `[
  {
    "examCode": "JEE_MAIN",
    "subjectSlug": "mathematics",
    "difficulty": "MEDIUM",
    "year": 2025,
    "statement": "Evaluate the definite integral $$\\\\int_0^1 x^2\\\\,dx$$.",
    "optionA": "1/3",
    "optionB": "1/2",
    "optionC": "2/3",
    "optionD": "1",
    "correctAnswer": "A",
    "marks": 4,
    "negativeMarks": 1,
    "explanation": "$\\\\int_0^1 x^2\\\\,dx = [x^3/3]_0^1 = 1/3$."
  }
]`;

export default async function AdminQuestionsPage({
  searchParams,
}: {
  searchParams: Promise<{
    saved?: string;
    msg?: string;
    err?: string;
    imported?: string;
    skipped?: string;
  }>;
}) {
  const user = await requireUser("/admin/questions");
  if (user.role !== "ADMIN") redirect("/dashboard");

  const { saved, msg, err, imported, skipped } = await searchParams;
  const [exams, subjects, totalQuestions, recentQuestions] = await Promise.all([
    db.examination.findMany({ where: { archivedAt: null }, orderBy: { code: "asc" } }),
    db.subject.findMany({ orderBy: { name: "asc" } }),
    db.question.count(),
    db.question.findMany({
      include: {
        examination: { select: { code: true } },
        subject: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
  ]);

  const inputClass =
    "w-full rounded-lg border border-border/80 bg-background px-3 py-2 text-sm transition-colors focus:border-primary focus:outline-none";

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-border/60 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-0.5 text-xs font-medium text-primary">
            <ListChecks className="size-3.5" aria-hidden />
            Question Bank Governance
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Question &amp; PYQ Manager
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Publish single MCQs, bulk-import JSON question sets with LaTeX formulas, or remove
            items from the live bank.
          </p>
        </div>
        <Badge variant="outline" className="w-fit shrink-0 tabular-nums">
          {totalQuestions.toLocaleString()} total questions
        </Badge>
      </div>

      {/* Feedback Banners */}
      {saved === "1" && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>Question published to the live Question Bank.</span>
        </div>
      )}
      {typeof imported === "string" && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>
            Bulk import finished: {imported} added, {skipped ?? "0"} skipped (duplicates or
            invalid entries).
          </span>
        </div>
      )}
      {msg === "question_deleted" && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>Question removed from the Question Bank.</span>
        </div>
      )}
      {err && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
          <AlertTriangle className="size-4 shrink-0" />
          <span>
            Could not save question(s): check JSON syntax, exam code, and required fields.
          </span>
        </div>
      )}

      {/* Single Question Form */}
      <Card className="border-border/70">
        <CardHeader className="border-b border-border/60 pb-4">
          <CardTitle className="flex items-center gap-2 text-base font-semibold tracking-tight">
            <FilePlus2 className="size-4 text-primary" aria-hidden />
            Add Verified Question / PYQ
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-5">
          <form action="/api/admin/questions" method="POST" className="space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <select name="examinationId" required aria-label="Examination" className={inputClass}>
                {exams.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.code}
                  </option>
                ))}
              </select>
              <select name="subjectSlug" required aria-label="Subject" className={inputClass}>
                {subjects.map((s) => (
                  <option key={s.id} value={s.slug}>
                    {s.name}
                  </option>
                ))}
              </select>
              <select name="difficulty" required aria-label="Difficulty" className={inputClass}>
                <option value="EASY">EASY</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HARD">HARD</option>
              </select>
              <input
                name="year"
                type="number"
                placeholder="PYQ Year (e.g. 2026)"
                className={inputClass}
              />
            </div>

            <textarea
              name="statement"
              required
              rows={3}
              placeholder="Enter full question statement (supports $inline$ and $$block$$ LaTeX)..."
              className={`${inputClass} p-3`}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <input name="optionA" required placeholder="Option A" className={inputClass} />
              <input name="optionB" required placeholder="Option B" className={inputClass} />
              <input name="optionC" required placeholder="Option C" className={inputClass} />
              <input name="optionD" required placeholder="Option D" className={inputClass} />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <select name="correctAnswer" required aria-label="Correct Answer" className={inputClass}>
                <option value="A">Correct: A</option>
                <option value="B">Correct: B</option>
                <option value="C">Correct: C</option>
                <option value="D">Correct: D</option>
              </select>
              <input
                name="marks"
                type="number"
                defaultValue={4}
                placeholder="Marks (+4)"
                className={inputClass}
              />
              <input
                name="negativeMarks"
                type="number"
                defaultValue={1}
                placeholder="Negative Marks (1)"
                className={inputClass}
              />
            </div>

            <textarea
              name="explanation"
              rows={2}
              placeholder="Step-by-step solution & formula explanation..."
              className={`${inputClass} p-3`}
            />

            <Button type="submit" className="font-medium">
              Publish Question to Live Bank
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Bulk JSON Importer */}
      <Card className="border-border/70">
        <CardHeader className="border-b border-border/60 pb-4">
          <CardTitle className="flex items-center gap-2 text-base font-semibold tracking-tight">
            <FileJson className="size-4 text-primary" aria-hidden />
            Bulk JSON Question &amp; PYQ Importer
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-5">
          <form action="/api/admin/questions" method="POST" className="space-y-3 text-sm">
            <p className="text-xs leading-relaxed text-muted-foreground">
              Paste a JSON array of question objects using{" "}
              <code className="rounded bg-muted px-1 py-0.5 text-foreground">examCode</code> (or{" "}
              <code className="rounded bg-muted px-1 py-0.5 text-foreground">examinationId</code>),{" "}
              <code className="rounded bg-muted px-1 py-0.5 text-foreground">subjectSlug</code>,{" "}
              <code className="rounded bg-muted px-1 py-0.5 text-foreground">statement</code>,{" "}
              <code className="rounded bg-muted px-1 py-0.5 text-foreground">optionA–optionD</code>,
              and <code className="rounded bg-muted px-1 py-0.5 text-foreground">correctAnswer</code>.
              Duplicate statements per exam are skipped automatically.
            </p>
            <textarea
              name="bulkJson"
              required
              rows={8}
              defaultValue={SAMPLE_BULK_JSON}
              className="w-full rounded-lg border border-border/80 bg-background p-3 font-mono text-xs focus:border-primary focus:outline-none"
            />
            <Button type="submit" variant="secondary" className="font-medium">
              Import JSON Question Batch
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Latest Questions */}
      <Card className="border-border/70">
        <CardHeader className="border-b border-border/60 pb-4">
          <CardTitle className="text-base font-semibold tracking-tight">
            Latest Questions in Live Bank ({recentQuestions.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border/60 p-0 text-sm">
          {recentQuestions.map((q) => (
            <div
              key={q.id}
              className="flex items-start justify-between gap-4 p-4 transition-colors hover:bg-muted/30"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="font-mono text-[11px]">
                    {q.examination.code}
                  </Badge>
                  <Badge variant="muted">{q.subject.name}</Badge>
                  <Badge variant="muted">{q.difficulty}</Badge>
                  <span className="text-xs font-medium text-muted-foreground">
                    Ans: {q.correctAnswer}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-foreground">
                  <MathText text={q.statement} />
                </p>
              </div>
              <form action="/api/admin/questions/delete" method="POST" className="shrink-0">
                <input type="hidden" name="id" value={q.id} />
                <Button
                  type="submit"
                  size="sm"
                  variant="ghost"
                  aria-label="Delete question"
                  className="text-rose-500 hover:bg-rose-500/10 hover:text-rose-400"
                >
                  <Trash2 className="size-4" />
                </Button>
              </form>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}