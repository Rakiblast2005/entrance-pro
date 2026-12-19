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
        orderBy: { position: "asc" },
        include: {
          question: {
            include: {
              options: { orderBy: { position: "asc" } },
            },
          },
        },
      },
    },
  });

  if (!mockTest) notFound();

  const examQuestions = mockTest.questions
    .filter((link) => link.question.examinationId === mockTest.examinationId)
    .map((link) => ({
      id: link.question.id,
      prompt: link.question.statement ?? "",
      options: link.question.options ?? [],
      type: link.question.type ?? "MCQ",
      marks: link.question.marks,
      negativeMarks: link.question.negativeMarks,
    }));

  const isDiagnostic = mockTest.title.toLowerCase().includes("diagnostic");
  let scopedQuestions = examQuestions;
  if (isDiagnostic && examQuestions.length > 9) {
    const hash = [...mockTest.id].reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 0);
    const start = hash % examQuestions.length;
    scopedQuestions = Array.from({ length: 9 }, (_, i) => examQuestions[(start + i) % examQuestions.length]);
  }

  const rule = getDiagnosticRule(mockTest.examination.code, mockTest.title);
  const durationMinutes = rule ? rule.durationMinutes : mockTest.durationMinutes;
  const totalMarks = rule ? rule.totalMarks : mockTest.totalMarks;

  return (
    <MockTestRunner
      attemptUserId={user.id}
      mockTestId={mockTest.id}
      title={mockTest.title}
      examCode={mockTest.examination.code}
      durationSeconds={(durationMinutes ?? mockTest.durationMinutes) * 60}
      totalMarks={totalMarks}
      diagnosticRule={rule}
      questions={scopedQuestions}
    />
  );
}
