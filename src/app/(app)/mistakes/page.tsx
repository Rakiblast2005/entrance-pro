import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";
import { MistakesClient, type MistakeItem } from "@/components/mistakes-client";

export default async function MistakeNotebookPage() {
  const user = await requireUser("/mistakes");

  const wrongAnswers = await db.studentAnswer.findMany({
    where: {
      attempt: { userId: user.id },
      isCorrect: false,
    },
    include: {
      question: {
        include: {
          examination: { select: { code: true } },
          subject: { select: { name: true } },
          options: { orderBy: { position: "asc" } },
        },
      },
      attempt: { include: { mockTest: { select: { title: true } } } },
    },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });

  const items: MistakeItem[] = wrongAnswers.map((row) => ({
    id: row.id,
    selected: row.selected,
    mockTitle: row.attempt.mockTest.title,
    examCode: row.question.examination.code,
    subjectName: row.question.subject.name,
    difficulty: row.question.difficulty,
    year: row.question.year,
    statement: row.question.statement,
    correctAnswer: row.question.correctAnswer,
    explanation: row.question.explanation,
    options: row.question.options.map((o) => ({
      id: o.id,
      label: o.label,
      text: o.text,
    })),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Automated Mistake Notebook</h1>
          <p className="text-sm text-muted-foreground">
            Every incorrect question from your CBT mock tests is logged here with full options, LaTeX solutions, and review tracking.
          </p>
        </div>
        <Button asChild>
          <Link href="/practice">Practice Question Bank</Link>
        </Button>
      </div>

      <MistakesClient items={items} />
    </div>
  );
}