import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { CbtRunner } from "@/components/mock-test/cbt-runner";

export default async function TakeMockTestPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ subject?: string; topic?: string; fresh?: string }>;
}) {
  const { id } = await params;
  const { subject, topic, fresh } = await searchParams;

  const [user, mock] = await Promise.all([
    requireUser(`/mock-tests/${id}`),
    db.mockTest.findUnique({
      where: { id },
      include: {
        examination: { select: { id: true, code: true } },
        questions: {
          orderBy: { position: "asc" },
          include: {
            question: {
              include: {
                subject: { select: { name: true } },
                topic: { select: { title: true } },
                chapter: { select: { title: true } },
                options: { orderBy: { position: "asc" } },
              },
            },
          },
        },
      },
    }),
  ]);

  if (!mock) notFound();

  const normSubject = subject?.trim().toLowerCase();
  const normTopic = topic?.trim().toLowerCase();
  const isFilteredDrill = Boolean(normSubject || normTopic);

  let questionsList = mock.questions.map((link) => ({
    id: link.question.id,
    sectionName: link.sectionName,
    topicTitle: link.question.topic?.title ?? "",
    chapterTitle: link.question.chapter?.title ?? "",
    statement: link.question.statement,
    marks: link.question.marks,
    negativeMarks: link.question.negativeMarks,
    subjectName: link.question.subject.name,
    options: link.question.options.map((o) => ({
      id: o.id,
      label: o.label,
      text: o.text,
      position: o.position,
    })),
  }));

  if (isFilteredDrill) {
    const bankQuestions = await db.question.findMany({
      where: {
        examinationId: mock.examination.id,
        ...(normSubject
          ? { subject: { name: { equals: subject!.trim(), mode: "insensitive" } } }
          : {}),
        ...(normTopic
          ? {
              OR: [
                { topic: { title: { equals: topic!.trim(), mode: "insensitive" } } },
                { topic: { title: { contains: topic!.trim(), mode: "insensitive" } } },
                { chapter: { title: { contains: topic!.trim(), mode: "insensitive" } } },
              ],
            }
          : {}),
      },
      include: {
        subject: { select: { name: true } },
        topic: { select: { title: true } },
        chapter: { select: { title: true } },
        options: { orderBy: { position: "asc" } },
      },
      orderBy: { createdAt: "asc" },
      take: Math.max(1, mock.questions.length || 9),
    });

    const seen = new Set(questionsList.map((q) => q.id));
    for (const q of bankQuestions) {
      if (!seen.has(q.id)) {
        seen.add(q.id);
        questionsList.push({
          id: q.id,
          sectionName: q.topic?.title ?? q.chapter?.title ?? q.subject.name,
          topicTitle: q.topic?.title ?? "",
          chapterTitle: q.chapter?.title ?? "",
          statement: q.statement,
          marks: q.marks,
          negativeMarks: q.negativeMarks,
          subjectName: q.subject.name,
          options: q.options.map((o) => ({
            id: o.id,
            label: o.label,
            text: o.text,
            position: o.position,
          })),
        });
      }
    }
  }

  if (normSubject) {
    questionsList = questionsList.filter((q) => q.subjectName.toLowerCase() === normSubject);
  }

  if (isFilteredDrill) {
    const maxDrillQuestions = Math.max(1, mock.questions.length || 9);
    questionsList = questionsList.slice(0, maxDrillQuestions);
  }

  if (normTopic) {
    questionsList = questionsList.filter((q) => {
      const tTitle = q.topicTitle.toLowerCase().trim();
      const cTitle = q.chapterTitle.toLowerCase().trim();
      const sName = (q.sectionName ?? "").toLowerCase().trim();
      return (
        tTitle === normTopic ||
        tTitle.includes(normTopic) ||
        normTopic.includes(tTitle || "__none__") ||
        cTitle.includes(normTopic) ||
        sName.includes(normTopic)
      );
    });
  }

  const effectiveDurationMinutes = isFilteredDrill
    ? Math.max(2, Math.ceil(questionsList.length * 1.5))
    : mock.durationMinutes;

  if (fresh === "1") {
    await db.studentAttempt.updateMany({
      where: { userId: user.id, mockTestId: mock.id, status: "IN_PROGRESS" },
      data: { status: "EXPIRED", submittedAt: new Date() },
    });
  }

  let attempt = await db.studentAttempt.findFirst({
    where: { userId: user.id, mockTestId: mock.id, status: "IN_PROGRESS" },
    orderBy: { startedAt: "desc" },
  });

  if (attempt && new Date() > attempt.deadlineAt) {
    await db.studentAttempt.update({
      where: { id: attempt.id },
      data: { status: "EXPIRED", submittedAt: attempt.deadlineAt },
    });
    attempt = null;
  }

  if (!attempt) {
    const now = new Date();
    const deadlineAt = new Date(now.getTime() + effectiveDurationMinutes * 60 * 1000);
    attempt = await db.studentAttempt.create({
      data: {
        userId: user.id,
        mockTestId: mock.id,
        startedAt: now,
        deadlineAt,
        status: "IN_PROGRESS",
        patternId: mock.patternId,
      },
    });
  }

  const focusLabel = [subject, topic].filter(Boolean).join(" · ");

  const items = questionsList.map((q, idx) => ({
    id: q.id,
    position: idx + 1,
    sectionName: focusLabel ? `${q.subjectName} · ${focusLabel}` : q.sectionName,
    statement: q.statement,
    marks: q.marks,
    negativeMarks: q.negativeMarks,
    subjectName: q.subjectName,
    options: q.options,
  }));

  return (
    <CbtRunner
      attemptId={attempt.id}
      title={focusLabel ? `${mock.title} (${focusLabel})` : mock.title}
      examCode={mock.examination.code}
      category={mock.category}
      durationMinutes={effectiveDurationMinutes}
      deadlineIso={attempt.deadlineAt.toISOString()}
      questions={items}
    />
  );
}