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
  const { subject, topic } = await searchParams;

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
  const topicFilter = topic?.trim().toLowerCase() ?? "";
  const hasSubjectFilter = Boolean(subjectFilter && subjectFilter !== "all");
  const isDiagnostic = mockTest.title.toLowerCase().includes("diagnostic");

  // Unique per-exam + per-test deterministic seed across all 31 exams.
  const examSeed = `${mockTest.examination.code}:${mockTest.examination.id}:${mockTest.id}`;
  const seedHash = [...examSeed].reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 0);

  const examLinks = mockTest.questions.filter(
    (link) => link.question.examinationId === mockTest.examinationId
  );

  const filteredLinks = examLinks.filter((link) => {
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

  // Strictly scope bank queries to THIS examinationId only (no cross-exam leakage).
  const bankQuestions = await db.question.findMany({
    where: {
      examinationId: mockTest.examinationId,
      ...(hasSubjectFilter
        ? {
            subject: {
              OR: [
                { slug: { contains: subjectFilter, mode: "insensitive" } },
                { name: { contains: subjectFilter, mode: "insensitive" } },
              ],
            },
          }
        : {}),
    },
    include: {
      options: { orderBy: { position: "asc" } },
      subject: { select: { name: true, slug: true } },
    },
    orderBy: { id: "asc" },
    take: 120,
  });

  const topicMatchedBank = topicFilter
    ? bankQuestions.filter((q) => (q.statement ?? "").toLowerCase().includes(topicFilter))
    : [];
  const remainingBank = topicFilter
    ? bankQuestions.filter((q) => !(q.statement ?? "").toLowerCase().includes(topicFilter))
    : bankQuestions;

  const orderedBank = [...topicMatchedBank, ...remainingBank];
  const rotatedBank =
    orderedBank.length > 0
      ? orderedBank.map((_, i) => orderedBank[(seedHash + i) % orderedBank.length])
      : [];

  const linkedQuestions = (filteredLinks.length > 0 ? filteredLinks : examLinks).map(
    (link) => link.question
  );

  const combined =
    isDiagnostic && hasSubjectFilter
      ? [...rotatedBank, ...linkedQuestions]
      : [...linkedQuestions, ...rotatedBank];

  const seenIds = new Set<string>();
  const seenStatements = new Set<string>();
  const deduped = combined.filter((q) => {
    if (q.examinationId !== mockTest.examinationId) return false;
    if (seenIds.has(q.id)) return false;
    const normStmt = (q.statement ?? "").trim().toLowerCase();
    if (normStmt && seenStatements.has(normStmt)) return false;
    seenIds.add(q.id);
    if (normStmt) seenStatements.add(normStmt);
    return true;
  });

  const targetCount = isDiagnostic ? Math.min(9, deduped.length) : deduped.length;
  const scopedQuestions = deduped.slice(0, targetCount).map((q) => ({
    id: q.id,
    prompt: q.statement ?? "",
    options: q.options ?? [],
    type: q.type ?? "MCQ",
    marks: q.marks,
    negativeMarks: q.negativeMarks,
  }));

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
