import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { MockTestBrowser } from "@/components/mock-test/mock-test-browser";

export default async function MockTestsPage() {
  const user = await requireUser("/mock-tests");

  const mocks = await db.mockTest.findMany({
    include: {
      examination: { select: { code: true, name: true } },
      questions: {
        include: {
          question: {
            include: { subject: { select: { name: true } } },
          },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const attempts = await db.studentAttempt.findMany({
    where: { userId: user.id },
    include: { mockTest: { include: { examination: { select: { code: true } } } } },
    orderBy: { startedAt: "desc" },
    take: 10,
  });

  const mockItems = mocks.map((m) => ({
    id: m.id,
    title: m.title,
    category: m.category,
    durationMinutes: m.durationMinutes,
    totalMarks: m.totalMarks,
    questionCount: m.questions.length,
    examCode: m.examination.code,
    examName: m.examination.name,
    subjects: Array.from(new Set(m.questions.map((q) => q.question.subject.name))),
  }));

  const attemptItems = attempts.map((a) => ({
    id: a.id,
    mockTestId: a.mockTestId,
    title: a.mockTest.title,
    examCode: a.mockTest.examination.code,
    status: a.status,
    score: a.score,
    totalMarks: a.mockTest.totalMarks,
    startedAt: a.startedAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">CBT Mock Test Center</h1>
        <p className="text-sm text-muted-foreground">
          Search exams, choose a topic focus, and start timed mock tests with server-validated timers and instant diagnostics.
        </p>
      </div>

      <MockTestBrowser mocks={mockItems} attempts={attemptItems} />
    </div>
  );
}