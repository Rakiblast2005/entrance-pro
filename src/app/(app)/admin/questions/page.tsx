import { redirect } from "next/navigation";
import { Trash2 } from "lucide-react";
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
  searchParams: Promise<{ saved?: string; msg?: string; err?: string; imported?: string; skipped?: string }>;
}) {
  const user = await requireUser("/admin/questions");
  if (user.role !== "ADMIN") redirect("/dashboard");

  const { saved, msg, err, imported, skipped } = await searchParams;
  const [exams, subjects, totalQuestions, recentQuestions] = await Promise.all([
    db.examination.findMany({ where: { archivedAt: null }, orderBy: { code: "asc" } }),
    db.subject.findMany({ orderBy: { name: "asc" } }),
    db.question.count(),
    db.question.findMany({
      include: { examination: { select: { code: true } }, subject: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="default" className="mb-1">Question Bank Governance</Badge>
        <h1 className="text-2xl font-bold tracking-tight">Question &amp; PYQ Manager ({totalQuestions})</h1>
        <p className="text-sm text-muted-foreground">
          Publish single MCQs, bulk-import JSON question sets with LaTeX formulas, or remove items from the live bank.
        </p>
      </div>

      {saved === "1" && (
        <div className="rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-400">
          Question published to the live Question Bank.
        </div>
      )}
      {typeof imported === "string" && (
        <div className="rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-400">
          Bulk import finished: {imported} added, {skipped ?? "0"} skipped (duplicates or invalid entries).
        </div>
      )}
      {msg === "question_deleted" && (
        <div className="rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-400">
          Question removed from the Question Bank.
        </div>
      )}
      {err && (
        <div className="rounded-md border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-400">
          Could not save question(s): check JSON syntax, exam code, and required fields.
        </div>
      )}

      <Card>
        <CardHeader><CardTitle className="text-base">Add Verified Question / PYQ</CardTitle></CardHeader>
        <CardContent>
          <form action="/api/admin/questions" method="POST" className="space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-4">
              <select name="examinationId" required className="rounded-md border bg-background px-3 py-2">
                {exams.map((e) => <option key={e.id} value={e.id}>{e.code}</option>)}
              </select>
              <select name="subjectSlug" required className="rounded-md border bg-background px-3 py-2">
                {subjects.map((s) => <option key={s.id} value={s.slug}>{s.name}</option>)}
              `</select>
              <select name="difficulty" required className="rounded-md border bg-background px-3 py-2">
                <option value="EASY">EASY</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HARD">HARD</option>
              </select>
              <input name="year" type="number" placeholder="PYQ Year (e.g. 2026)" className="rounded-md border bg-background px-3 py-2" />
            </div>
            <textarea name="statement" required rows={3} placeholder="Enter full question statement (supports $inline$ and $$block$$ LaTeX)..." className="w-full rounded-md border bg-background p-3" />
            <div className="grid gap-3 sm:grid-cols-2">
              <input name="optionA" required placeholder="Option A" className="rounded-md border bg-background px-3 py-2" />
              <input name="optionB" required placeholder="Option B" className="rounded-md border bg-background px-3 py-2" />
              <input name="optionC" required placeholder="Option C" className="rounded-md border bg-background px-3 py-2" />
              <input name="optionD" required placeholder="Option D" className="rounded-md border bg-background px-3 py-2" />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <select name="correctAnswer" required className="rounded-md border bg-background px-3 py-2">
                <option value="A">Correct: A</option>
                <option value="B">Correct: B</option>
                <option value="C">Correct: C</option>
                <option value="D">Correct: D</option>
              </select>
              <input name="marks" type="number" defaultValue={4} placeholder="Marks (+4)" className="rounded-md border bg-background px-3 py-2" />
              <input name="negativeMarks" type="number" defaultValue={1} placeholder="Negative Marks (1)" className="rounded-md border bg-background px-3 py-2" />
            </div>
            <textarea name="explanation" rows={2} placeholder="Step-by-step solution & formula explanation..." className="w-full rounded-md border bg-background p-3" />
            <Button type="submit">Publish Question to Live Bank</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Bulk JSON Question &amp; PYQ Importer</CardTitle></CardHeader>
        <CardContent>
          <form action="/api/admin/questions" method="POST" className="space-y-3 text-sm">
            <p className="text-xs text-muted-foreground">
              Paste a JSON array of question objects using <code className="text-foreground">examCode</code> (or <code className="text-foreground">examinationId</code>), <code className="text-foreground">subjectSlug</code>, <code className="text-foreground">statement</code>, <code className="text-foreground">optionA</code>–<code className="text-foreground">optionD</code>, and <code className="text-foreground">correctAnswer</code>. Duplicate statements per exam are skipped automatically.
            </p>
            <textarea
              name="bulkJson"
              required
              rows={8}
              defaultValue={SAMPLE_BULK_JSON}
              className="w-full rounded-md border bg-background p-3 font-mono text-xs"
            />
            <Button type="submit" variant="secondary">Import JSON Question Batch</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Latest Questions in Live Bank ({recentQuestions.length})</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          {recentQuestions.map((q) => (
            <div key={q.id} className="flex items-start justify-between gap-4 rounded-md border p-3">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{q.examination.code}</Badge>
                  <Badge variant="muted">{q.subject.name}</Badge>
                  <Badge variant="muted">{q.difficulty}</Badge>
                  <span className="text-xs text-muted-foreground">Ans: {q.correctAnswer}</span>
                </div>
                <p className="text-xs text-foreground"><MathText text={q.statement} /></p>
              </div>
              <form action="/api/admin/questions/delete" method="POST">
                <input type="hidden" name="id" value={q.id} />
                <Button type="submit" size="sm" variant="ghost" className="text-rose-400 hover:text-rose-300">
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