import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { MockTestBrowser } from "@/components/mock-test/mock-test-browser";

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
                subject: { select: { id: true, name: true } },
                topic: { select: { id: true, title: true } },
                chapter: { select: { id: true, title: true } },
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
    db.syllabus.findMany({
      include: {
        units: {
          orderBy: { position: "asc" },
          include: {
            subject: { select: { name: true } },
            chapters: {
              orderBy: { position: "asc" },
              include: {
                topics: { orderBy: { position: "asc" }, select: { title: true } },
              },
            },
          },
        },
      },
    }),
  ]);

  const syllabiByExam = new Map<string, typeof syllabi>();
  for (const s of syllabi) {
    const list = syllabiByExam.get(s.examinationId) ?? [];
    list.push(s);
    syllabiByExam.set(s.examinationId, list);
  }

  const mockItems = mocks.map((m) => {
    const examSyllabi = syllabiByExam.get(m.examination.id) ?? [];

    const syllabusSubjects: string[] = [];
    const topicsBySubject: Record<string, string[]> = {};

    for (const syl of examSyllabi) {
      for (const unit of syl.units) {
        const subName = unit.subject.name;
        if (!syllabusSubjects.includes(subName)) syllabusSubjects.push(subName);

        const existing = topicsBySubject[subName] ?? [];
        const unitTopicTitles = unit.chapters.flatMap((ch) => [
          ...ch.topics.map((t) => t.title),
          ch.title,
        ]);
        topicsBySubject[subName] = Array.from(new Set([...existing, ...unitTopicTitles]));
      }
    }

    const questionSubjects = m.questions.map((q) => q.question.subject.name);
    const subjectNames = Array.from(new Set([...syllabusSubjects, ...questionSubjects]));

    for (const sub of subjectNames) {
      if (!topicsBySubject[sub]) topicsBySubject[sub] = [];
      const qTopicTitles = m.questions
        .filter((link) => link.question.subject.name === sub)
        .flatMap((link) => [link.question.topic?.title, link.question.chapter?.title, link.sectionName])
        .filter((v): v is string => Boolean(v && v.trim()));
      topicsBySubject[sub] = Array.from(new Set([...topicsBySubject[sub], ...qTopicTitles]));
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
          Search exams, pick a subject, select a topic from that exam&apos;s syllabus, and launch topic-based questions.
        </p>
      </div>

      <MockTestBrowser mocks={mockItems} attempts={attemptItems} />
    </div>
  );
}