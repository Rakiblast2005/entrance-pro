import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { QuestionPractice } from "@/components/practice/question-practice";

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string }>;
}) {
  await requireUser("/practice");
  const { exam: examSlug } = await searchParams;

  const examsWithQuestions = await db.examination.findMany({
    where: { questions: { some: { reviewStatus: "APPROVED" } }, archivedAt: null },
    orderBy: { code: "asc" },
  });

  const activeExam = examsWithQuestions.find((e) => e.slug === examSlug) ?? null;

  const questions = await db.question.findMany({
    where: {
      reviewStatus: "APPROVED",
      ...(activeExam ? { examinationId: activeExam.id } : {}),
    },
    include: {
      examination: { select: { code: true } },
      subject: { select: { name: true } },
      options: { orderBy: { position: "asc" } },
    },
    take: 60,
    orderBy: { createdAt: "asc" },
  });

  const formatted = questions.map((q) => ({
    id: q.id,
    examCode: q.examination.code,
    subjectName: q.subject.name,
    statement: q.statement,
    difficulty: q.difficulty,
    correctAnswer: q.correctAnswer,
    explanation: q.explanation,
    marks: q.marks,
    negativeMarks: q.negativeMarks,
    isSample: q.isSample,
    options: q.options.map((o) => ({ label: o.label, text: o.text })),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Question Bank &amp; Practice</h1>
          <p className="text-sm text-muted-foreground">
            Solve verified subject-wise questions with instant feedback and step-by-step solutions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={!activeExam ? "default" : "outline"} asChild>
            <Link href="/practice">All Exams</Link>
          </Button>
          {examsWithQuestions.map((ex) => (
            <Button
              key={ex.id}
              size="sm"
              variant={activeExam?.id === ex.id ? "default" : "outline"}
              asChild
            >
              <Link href={`/practice?exam=${ex.slug}`}>{ex.code}</Link>
            </Button>
          ))}
        </div>
      </div>

      {formatted.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No approved practice questions found yet.
          </CardContent>
        </Card>
      ) : (
        <QuestionPractice questions={formatted} />
      )}
    </div>
  );
}
