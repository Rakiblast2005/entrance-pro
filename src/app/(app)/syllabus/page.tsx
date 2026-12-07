import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SyllabusWorkspace } from "@/components/syllabus/syllabus-workspace";

export default async function SyllabusPage({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string }>;
}) {
  const user = await requireUser("/syllabus");
  const { exam: requestedSlug } = await searchParams;

  const [enrollments, allExams] = await Promise.all([
    db.studentExam.findMany({
      where: { userId: user.id, archivedAt: null },
      include: { examination: true },
      orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
    }),
    db.examination.findMany({
      where: { syllabi: { some: { units: { some: {} } } }, archivedAt: null },
      orderBy: { code: "asc" },
    }),
  ]);

  const enrolledIds = new Set(enrollments.map((e) => e.examinationId));
  const availableExams = [
    ...enrollments.map((e) => e.examination),
    ...allExams.filter((e) => !enrolledIds.has(e.id)),
  ];

  const activeExam =
    availableExams.find((e) => e.slug === requestedSlug) ?? availableExams[0] ?? null;

  if (!activeExam) {
    return (
      <Card>
        <CardContent className="py-12 text-center space-y-3">
          <h1 className="text-xl font-semibold">No Syllabus Loaded Yet</h1>
          <Button asChild><Link href="/explore">Explore Examinations</Link></Button>
        </CardContent>
      </Card>
    );
  }

  const syllabus = await db.syllabus.findFirst({
    where: { examinationId: activeExam.id },
    orderBy: { version: "desc" },
    include: {
      units: {
        orderBy: { position: "asc" },
        include: {
          subject: true,
          chapters: {
            orderBy: { position: "asc" },
            include: {
              topics: {
                orderBy: { position: "asc" },
                include: { progress: { where: { userId: user.id } } },
              },
            },
          },
        },
      },
    },
  });

  const chapters =
    syllabus?.units.flatMap((u) =>
      u.chapters.map((c) => ({
        id: c.id,
        title: c.title,
        subjectName: u.subject.name,
        unitTitle: u.title,
        topics: c.topics.map((t) => ({
          id: t.id,
          title: t.title,
          difficulty: t.difficulty,
          estimatedMinutes: t.estimatedMinutes,
          theory: t.theory,
          formulas: t.formulas,
          shortNotes: t.shortNotes,
          status: t.progress[0]?.status ?? ("NOT_STARTED" as const),
        })),
      }))
    ) ?? [];

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Syllabus &amp; Study Materials</h1>
          <p className="text-sm text-muted-foreground">
            Select any exam below to study concept explanations, formula sheets, and track topic completion.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {availableExams.map((ex) => (
            <Button
              key={ex.id}
              size="sm"
              variant={ex.id === activeExam.id ? "default" : "outline"}
              asChild
            >
              <Link href={`/syllabus?exam=${ex.slug}`}>{ex.code}</Link>
            </Button>
          ))}
        </div>
      </div>

      <SyllabusWorkspace
        examName={activeExam.name}
        examCode={activeExam.code}
        chapters={chapters}
      />
    </div>
  );
}
