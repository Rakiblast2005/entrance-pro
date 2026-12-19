import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { getDiagnosticRule } from "@/lib/diagnostic-config";
import { MockTestRunner } from "@/components/mock-test/mock-test-runner";

export default async function MockTestTakePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ subject?: string; topic?: string }>;
}) {
  const user = await requireUser("/mock-tests");
  const { id } = await params;
  const { subject } = await searchParams;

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
              subject: { select: { name: true, slug: true } },
            },
          },
        },
      },
    },
  });

  if (!mockTest) notFound();

  const subjectFilter = subject?.trim().toLowerCase() ?? "";
  const hasSubjectFilter = Boolean(subjectFilter && subjectFilter !== "all");

  const filteredLinks = mockTest.questions.filter((link) => {
    if (link.question.examinationId !== mockTest.examinationId) return false;
    if (!hasSubjectFilter) return true;
    const subjName = link.question.subject?.name?.toLowerCase() ?? "";
    const subjSlug = link.question.subject?.slug?.toLowerCase() ?? "";
    const section = link.sectionName?.toLowerCase() ?? "";
    return (
      subjName.includes(subjectFilter) ||
      subjSlug.includes(subjectFilter) ||
      section.includes(subjectFilter)
    );
  });

  let sourceQuestions = (
    filteredLinks.length > 0
      ? filteredLinks
      : mockTest.questions.filter(
          (link) => link.question.examinationId === mockTest.examinationId
        )
  ).map((link) => link.question);

  if (hasSubjectFilter && sourceQuestions.length < 9) {
    const extra = await db.question.findMany({
      where: {
        examinationId: mockTest.examinationId,
        id: { notIn: sourceQuestions.map((q) => q.id) },
        subject: {
          OR: [
            { slug: { contains: subjectFilter, mode: "insensitive" } },
            { name: { contains: subjectFilter, mode: "insensitive" } },
          ],
        },
      },
      include: { options: { orderBy: { position: "asc" } }, subject: { select: { name: true, slug: true } } },
      take: 9 - sourceQuestions.length,
    });
    sourceQuestions = [...sourceQuestions, ...extra];
  }

  const examQuestions = sourceQuestions.map((q) => ({
    id: q.id,
    prompt: q.statement ?? "",
    options: q.options ?? [],
    type: q.type ?? "MCQ",
    marks: q.marks,
    negativeMarks: q.negativeMarks,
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
  const totalMarks = hasSubjectFilter
    ? scopedQuestions.reduce((sum, q) => sum + (q.marks ?? 4), 0)
    : rule
      ? rule.totalMarks
      : mockTest.totalMarks;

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

