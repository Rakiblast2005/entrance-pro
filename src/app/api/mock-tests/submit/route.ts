import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

const uuidSchema = z.string().uuid();

const SubmitSchema = z.object({
  attemptId: z.string().uuid(),
  answers: z.record(
    z.string(),
    z.object({
      selected: z.string().nullable(),
      status: z.enum(["NOT_VISITED", "NOT_ANSWERED", "ANSWERED", "MARKED", "ANSWERED_MARKED"]),
    })
  ),
  questionSeconds: z.record(z.string(), z.number().nonnegative()).optional(),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = SubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid submission payload" }, { status: 400 });
  }

  const attempt = await db.studentAttempt.findUnique({
    where: { id: parsed.data.attemptId },
    include: {
      mockTest: {
        include: {
          questions: {
            orderBy: { position: "asc" },
            include: { question: { include: { subject: true } } },
          },
        },
      },
    },
  });

  if (!attempt || attempt.userId !== user.id) {
    return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
  }
  if (attempt.status !== "IN_PROGRESS") {
    return NextResponse.json({ attemptId: attempt.id, alreadySubmitted: true });
  }

  const baseQuestions = attempt.mockTest.questions.map((link) => link.question);
  const baseIds = new Set(baseQuestions.map((q) => q.id));
  const extraIds = Object.keys(parsed.data.answers).filter((id) => !baseIds.has(id) && uuidSchema.safeParse(id).success);
  const extraQuestions = extraIds.length > 0
    ? await db.question.findMany({ where: { id: { in: extraIds } }, include: { subject: true } })
    : [];
  const questionsToGrade = [...baseQuestions, ...extraQuestions];
  const computedMaxScore = extraQuestions.length > 0
    ? questionsToGrade.reduce((sum, q) => sum + q.marks, 0)
    : attempt.mockTest.totalMarks;

  const qSecondsMap = parsed.data.questionSeconds ?? {};
  let totalScore = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;
  let totalTimeSeconds = 0;
  let fastCorrectCount = 0;
  let slowCorrectCount = 0;
  let negativeTrapCount = 0;

  const subjectStats: Record<
    string,
    { subject: string; correct: number; total: number; score: number; timeSeconds: number }
  > = {};

  await db.$transaction(async (tx) => {
    for (const q of questionsToGrade) {
      const incoming = parsed.data.answers[q.id];
      const selected = incoming?.selected ?? null;
      const subName = q.subject.name;
      const sec = Math.round(qSecondsMap[q.id] ?? 0);
      totalTimeSeconds += sec;

      if (!subjectStats[subName]) {
        subjectStats[subName] = { subject: subName, correct: 0, total: 0, score: 0, timeSeconds: 0 };
      }
      subjectStats[subName].total += 1;
      subjectStats[subName].timeSeconds += sec;

      let isCorrect: boolean | null = null;
      let marksAwarded = 0;

      if (!selected) {
        unattemptedCount += 1;
      } else if (selected.trim().toUpperCase() === q.correctAnswer.trim().toUpperCase()) {
        isCorrect = true;
        marksAwarded = q.marks;
        correctCount += 1;
        subjectStats[subName].correct += 1;
        if (sec <= 75) fastCorrectCount += 1;
        else slowCorrectCount += 1;
      } else {
        isCorrect = false;
        marksAwarded = -Math.abs(q.negativeMarks);
        incorrectCount += 1;
        if (marksAwarded < 0) negativeTrapCount += 1;
      }

      totalScore += marksAwarded;
      subjectStats[subName].score += marksAwarded;

      await tx.studentAnswer.upsert({
        where: { attemptId_questionId: { attemptId: attempt.id, questionId: q.id } },
        update: {
          selected,
          status: incoming?.status ?? (selected ? "ANSWERED" : "NOT_ANSWERED"),
          isCorrect,
          marksAwarded,
        },
        create: {
          attemptId: attempt.id,
          questionId: q.id,
          selected,
          status: incoming?.status ?? (selected ? "ANSWERED" : "NOT_ANSWERED"),
          isCorrect,
          marksAwarded,
        },
      });
    }

    const submittedAt = new Date();
    const isExpired = submittedAt > attempt.deadlineAt;
    await tx.studentAttempt.update({
      where: { id: attempt.id },
      data: {
        status: isExpired ? "EXPIRED" : "SUBMITTED",
        submittedAt,
        score: isExpired ? 0 : totalScore,
      },
    });

    const attemptedTotal = correctCount + incorrectCount;
    const accuracy = attemptedTotal > 0 ? Math.round((correctCount / attemptedTotal) * 100) : 0;

    const summaryPayload = {
      totalScore,
      maxScore: computedMaxScore,
      correctCount,
      incorrectCount,
      unattemptedCount,
      accuracy,
      totalTimeSeconds,
      fastCorrectCount,
      slowCorrectCount,
      negativeTrapCount,
      questionSeconds: qSecondsMap,
      subjects: Object.values(subjectStats),
    };

    await tx.performanceReport.upsert({
      where: { attemptId: attempt.id },
      update: { summary: summaryPayload },
      create: { attemptId: attempt.id, userId: user.id, summary: summaryPayload },
    });
  });

  return NextResponse.json({ attemptId: attempt.id });
}
