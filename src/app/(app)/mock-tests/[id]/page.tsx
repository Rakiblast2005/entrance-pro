import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { getDiagnosticRule } from "@/lib/diagnostic-config";
import { MockTestRunner } from "@/components/mock-test/mock-test-runner";

export default async function MockTestTakePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser("/mock-tests");
  const { id } = await params;

  const mockTest = await db.mockTest.findUnique({
    where: { id },
    include: {
      examination: { select: { id: true, code: true, name: true } },
      questions: {
        where: {
          question: {
            examinationId: undefined, // replace below with mockTest.examinationId after fetch or in separate query
          },
        },
        include: {
          question: true,
        },
      },
    },
  });

  if (!mockTest) notFound();

  const scopedQuestions = mockTest.questions
    .filter((link) => link.question.examinationId === mockTest.examinationId)
    .slice(0, 9)
    .map((link) => ({
      id: link.question.id,
      prompt: link.question.prompt ?? link.question.questionText ?? "",
      options: Array.isArray(link.question.options) ? link.question.options : [],
      type: link.question.type ?? link.question.questionType ?? "MCQ",
      marks: link.question.marks,
      negativeMarks: link.question.negativeMarks,
    }));

  const rule = getDiagnosticRule(mockTest.examination.code, mockTest.title);
  const durationMinutes = rule ? rule.durationMinutes : mockTest.durationMinutes;
  const totalMarks = rule ? rule.totalMarks : mockTest.totalMarks;

  return (
    <MockTestRunner
      attemptUserId={user.id}
      mockTestId={mockTest.id}
      title={mockTest.title}
      examCode={mockTest.examination.code}
      durationSeconds={durationMinutes * 60}
      totalMarks={totalMarks}
      diagnosticRule={rule}
      questions={scopedQuestions}
    />
  );
}
