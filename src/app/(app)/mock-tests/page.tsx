import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  ClipboardList,
  Layers,
  Timer,
} from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
      include: {
        mockTest: { include: { examination: { select: { code: true } } } },
        report: true,
      },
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

  const attemptItems = attempts.map((a) => {
    const summary =
      (a.report?.summary as {
        totalScore?: number;
        maxScore?: number;
        correctCount?: number;
        incorrectCount?: number;
        unattemptedCount?: number;
      } | null) ?? {};

    const totalScore = summary.totalScore ?? a.score ?? 0;
    const isAllCorrect =
      (summary.incorrectCount ?? 0) === 0 &&
      (summary.unattemptedCount ?? 0) === 0 &&
      (summary.correctCount ?? 0) > 0;
    const totalMarks = isAllCorrect
      ? totalScore
      : (summary.maxScore ?? a.mockTest.totalMarks);

    return {
      id: a.id,
      mockTestId: a.mockTestId,
      title: a.mockTest.title,
      examCode: a.mockTest.examination.code,
      status: a.status,
      score: totalScore,
      totalMarks,
      startedAt: a.startedAt.toISOString(),
    };
  });

  const uniqueExams = new Set(mockItems.map((m) => m.examCode)).size;
  const completedAttempts = attemptItems.filter(
    (a) => a.status === "SUBMITTED" || a.status === "EXPIRED"
  ).length;
  const totalQuestions = mockItems.reduce((sum, m) => sum + m.questionCount, 0);

  const stats = [
    { label: "Available Mocks", value: mockItems.length.toLocaleString(), icon: ClipboardList },
    { label: "Covered Exams", value: uniqueExams.toLocaleString(), icon: Layers },
    { label: "Total Mock Questions", value: totalQuestions.toLocaleString(), icon: BookOpenCheck },
    { label: "Completed Attempts", value: completedAttempts.toLocaleString(), icon: CheckCircle2 },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-border/60 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-0.5 text-xs font-medium text-primary">
            <Timer className="size-3.5" aria-hidden />
            CBT Exam Engine
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">CBT Mock Test Center</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Search exams, pick a subject, select a topic from that exam&apos;s syllabus, and launch
            timed, topic-based questions.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/mistakes">Review Mistakes</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/practice">
              Question Bank
              <ArrowRight className="ml-1.5 size-3.5" />
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card
            key={stat.label}
            className="border-border/70 transition-colors hover:border-primary/40"
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
                <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <stat.icon className="size-4" aria-hidden />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Browser */}
      <MockTestBrowser mocks={mockItems} attempts={attemptItems} />
    </div>
  );
}
