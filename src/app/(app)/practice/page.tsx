import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import {
  type DifficultyLevel,
  getExamCalibration,
} from "@/lib/exam-difficulty-config";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { QuestionPractice } from "@/components/practice/question-practice";

function pickWeightedQuestions<T extends { difficulty: string }>(
  pool: T[],
  count: number,
  mix: { easy: number; medium: number; hard: number }
): T[] {
  const byDiff = {
    EASY: pool.filter((q) => q.difficulty.toUpperCase() === "EASY"),
    MEDIUM: pool.filter((q) => q.difficulty.toUpperCase() === "MEDIUM"),
    HARD: pool.filter((q) => q.difficulty.toUpperCase() === "HARD"),
  };

  const targetEasy = Math.round((count * mix.easy) / 100);
  const targetHard = Math.round((count * mix.hard) / 100);
  const targetMed = Math.max(0, count - targetEasy - targetHard);

  const picked: T[] = [
    ...byDiff.EASY.slice(0, targetEasy),
    ...byDiff.MEDIUM.slice(0, targetMed),
    ...byDiff.HARD.slice(0, targetHard),
  ];

  if (picked.length < count) {
    const used = new Set(picked);
    for (const q of pool) {
      if (picked.length >= count) break;
      if (!used.has(q)) picked.push(q);
    }
  }

  return picked.slice(0, count);
}

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string; difficulty?: string }>;
}) {
  await requireUser("/practice");
  const { exam: examSlug, difficulty: rawDifficulty } = await searchParams;

  const normalizedDiff = rawDifficulty?.toUpperCase();
  const explicitDifficulty: DifficultyLevel | null =
    normalizedDiff === "EASY" || normalizedDiff === "MEDIUM" || normalizedDiff === "HARD"
      ? normalizedDiff
      : null;

  const examsWithQuestions = await db.examination.findMany({
    where: { questions: { some: { reviewStatus: "APPROVED" } }, archivedAt: null },
    orderBy: { code: "asc" },
  });

  const activeExam = examsWithQuestions.find((e) => e.slug === examSlug) ?? null;
  const calibration = activeExam ? getExamCalibration(activeExam.code) : null;

  const questions = await db.question.findMany({
    where: {
      reviewStatus: "APPROVED",
      ...(activeExam ? { examinationId: activeExam.id } : {}),
      ...(explicitDifficulty ? { difficulty: explicitDifficulty } : {}),
    },
    include: {
      examination: { select: { code: true } },
      subject: { select: { name: true } },
      options: { orderBy: { position: "asc" } },
    },
    take: activeExam ? 180 : 60,
    orderBy: { createdAt: "asc" },
  });

  const calibratedQuestions =
    activeExam && calibration && !explicitDifficulty
      ? pickWeightedQuestions(questions, 60, calibration.mix)
      : questions.slice(0, 60);

  const formatted = calibratedQuestions.map((q) => ({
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

      {activeExam && calibration && (
        <Card className="border-primary/25 bg-primary/5">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
            <div className="space-y-0.5">
              <p className="font-semibold text-foreground">
                {activeExam.code} Real-Exam Mix:{" "}
                {explicitDifficulty
                  ? `${explicitDifficulty} Only`
                  : `${calibration.mix.easy}% Easy · ${calibration.mix.medium}% Medium · ${calibration.mix.hard}% Hard`}
              </p>
              <p className="text-muted-foreground">{calibration.examStyleHint}</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Button
                size="sm"
                variant={!explicitDifficulty ? "default" : "outline"}
                asChild
              >
                <Link href={`/practice?exam=${activeExam.slug}`}>Exam Mix</Link>
              </Button>
              {(["EASY", "MEDIUM", "HARD"] as const).map((lvl) => (
                <Button
                  key={lvl}
                  size="sm"
                  variant={explicitDifficulty === lvl ? "default" : "outline"}
                  asChild
                >
                  <Link href={`/practice?exam=${activeExam.slug}&difficulty=${lvl.toLowerCase()}`}>
                    {lvl[0] + lvl.slice(1).toLowerCase()}
                  </Link>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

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
