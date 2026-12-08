import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { CbtRunner } from "@/components/mock-test/cbt-runner";

export default async function TakeMockTestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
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

  let attempt = await db.studentAttempt.findFirst({
    where: { userId: user.id, mockTestId: mock.id, status: "IN_PROGRESS" },
    orderBy: { startedAt: "desc" },
  });

  if (!attempt) {
    const now = new Date();
    const deadlineAt = new Date(now.getTime() + mock.durationMinutes * 60 * 1000);
    attempt = await db.studentAttempt.create({
      data: { userId: user.id, mockTestId: mock.id, startedAt: now, deadlineAt, status: "IN_PROGRESS" },
    });
  } else if (new Date() > attempt.deadlineAt) {
    redirect(`/mock-tests/result/${attempt.id}`);
  }

  const items = mock.questions.map((link) => ({
    id: link.question.id,
    position: link.position,
    sectionName: link.sectionName,
    statement: link.question.statement,
    marks: link.question.marks,
    negativeMarks: link.question.negativeMarks,
    subjectName: link.question.subject.name,
    options: link.question.options.map((o) => ({ id: o.id, label: o.label, text: o.text, position: o.position })),
  }));

  return (
    <CbtRunner
      attemptId={attempt.id}
      title={mock.title}
      examCode={mock.examination.code}
      category={mock.category}
      durationMinutes={mock.durationMinutes}
      deadlineIso={attempt.deadlineAt.toISOString()}
      questions={items}
    />
  );
}