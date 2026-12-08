import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { MockTestBrowser } from "@/components/mock-test/mock-test-browser";

const DEFAULT_TOPICS_BY_SUBJECT: Record<string, string[]> = {
  Physics: ["Mechanics", "Kinematics", "Laws of Motion", "Work, Energy & Power", "Electromagnetism", "Current Electricity", "Optics", "Modern Physics"],
  Chemistry: ["Mole Concept & Stoichiometry", "Atomic Structure", "Chemical Bonding", "Thermodynamics", "Equilibrium", "Electrochemistry", "Organic Chemistry", "Coordination Compounds"],
  Mathematics: ["Calculus", "Limits & Continuity", "Differential Equations", "Algebra", "Matrices & Determinants", "Coordinate Geometry", "Vectors & 3D", "Probability"],
};

export default async function MockTestsPage() {
  const user = await requireUser("/mock-tests");

  const [mocks, attempts, syllabi] = await Promise.all([
    db.mockTest.findMany({
      include: {
        examination: { select: { id: true, code: true, name: true } },
        questions: {
          include: {
            question: {
              include: {
                subject: { select: { name: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: "asc" },
    }),
    db.studentAttempt.findMany({
      where: { userId: user.id },
      include: { mockTest: { include: { examination: { select: { code: true } } } } },
      orderBy: { startedAt: "desc" },
      take: 10,
    }),
    db.syllabus.findMany(),
  ]);

  const syllabiByExam = new Map<string, Array<Record<string, unknown>>>();
  for (const row of syllabi as unknown as Array<Record<string, unknown>>) {
    const examId = String(row.examinationId ?? "");
    const list = syllabiByExam.get(examId) ?? [];
    list.push(row);
    syllabiByExam.set(examId, list);
  }

  const mockItems = mocks.map((m) => {
    const questionSubjects = Array.from(
      new Set(m.questions.map((q) => q.question.subject.name).filter(Boolean))
    );
    const examSyllabi = syllabiByExam.get(m.examination.id) ?? [];

    const syllabusSubjects = examSyllabi
      .map((s) => String(s.subject ?? s.subjectName ?? "").trim())
      .filter(Boolean);

    const subjectNames = Array.from(
      new Set([
        ...questionSubjects,
        ...syllabusSubjects,
        ...(questionSubjects.length === 0 && syllabusSubjects.length === 0
          ? ["Physics", "Chemistry", "Mathematics"]
          : []),
      ])
    );

    const topicsBySubject: Record<string, string[]> = {};
    for (const sub of subjectNames) {
      const dbTopics = examSyllabi
        .filter((s) => {
          const sName = String(s.subject ?? s.subjectName ?? "").toLowerCase();
          return sName.includes(sub.toLowerCase()) || sub.toLowerCase().includes(sName);
        })
        .flatMap((s) =>
          [s.topic, s.topicName, s.chapter, s.unit, s.unitName]
            .map((v) => (typeof v === "string" ? v.trim() : ""))
            .filter(Boolean)
        );

      const fallbackKey = Object.keys(DEFAULT_TOPICS_BY_SUBJECT).find((k) =>
        sub.toLowerCase().includes(k.toLowerCase())
      );
      const fallbackTopics = fallbackKey ? DEFAULT_TOPICS_BY_SUBJECT[fallbackKey] : [];

      topicsBySubject[sub] = Array.from(new Set([...dbTopics, ...fallbackTopics]));
    }

    return {
      id: m.id,
      title: m.title,
      category: m.category,
      durationMinutes: m.durationMinutes,
      totalMarks: m.totalMarks,
      questionCount: m.questions.length,
      examCode: m.examination.code,
      examName: m.examination.name,
      subjects: subjectNames,
      topicsBySubject,
    };
  });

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
          Search exams, select a subject first, pick a topic from that subject, and start a timed mock test.
        </p>
      </div>

      <MockTestBrowser mocks={mockItems} attempts={attemptItems} />
    </div>
  );
}