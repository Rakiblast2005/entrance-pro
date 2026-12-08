import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { CbtRunner } from "@/components/mock-test/cbt-runner";

export default async function TakeMockTestPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ topic?: string; fresh?: string }>;
}) {
  const { id } = await params;
  const { topic, fresh } = await searchParams;
  const user = await requireUser(`/mock-tests/${id}`);

  const mock = await db.mockTest.findUnique({
    where: { id },
    include: {
      examination: { select: { code: true } },
      questions: {
        orderBy: { position: "asc" },
        include: {
          question: {
            include: {
              subject: { select: { name: true } },
              options: { orderBy: { position: "asc" } },
            },
          },
        },
      },
    },
  });

  if (!mock) notFound();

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
    const deadlineAt = new Date(now.getTime() + mock.durationMinutes * 60 * 1000);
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

  const normalizedTopic = topic?.trim().toLowerCase();
  const filteredLinks =
    normalizedTopic && normalizedTopic !== "all"
      ? mock.questions.filter(
          (link) =>
            link.question.subject.name.toLowerCase().includes(normalizedTopic) ||
            (link.sectionName ?? "").toLowerCase().includes(normalizedTopic) ||
            link.question.statement.toLowerCase().includes(normalizedTopic)
        )
      : mock.questions;

  const sourceLinks = filteredLinks.length > 0 ? filteredLinks : mock.questions;

  const items = sourceLinks.map((link, idx) => ({
    id: link.question.id,
    position: idx + 1,
    sectionName: topic && topic !== "all" ? `${link.sectionName ?? link.question.subject.name} · ${topic}` : link.sectionName,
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

  return (
    <CbtRunner
      attemptId={attempt.id}
      title={topic && topic !== "all" ? `${mock.title} (${topic})` : mock.title}
      examCode={mock.examination.code}
      category={mock.category}
      durationMinutes={mock.durationMinutes}
      deadlineIso={attempt.deadlineAt.toISOString()}
      questions={items}
    />
  );
}