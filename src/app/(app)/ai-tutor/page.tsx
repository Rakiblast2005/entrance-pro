import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { AiTutorClient } from "@/components/ai-tutor/ai-tutor-client";

export default async function AiTutorPage() {
  const user = await requireUser("/ai-tutor");

  const [enrollments, completedTopics, mockCount] = await Promise.all([
    db.studentExam.findMany({
      where: { userId: user.id, archivedAt: null },
      include: { examination: { select: { code: true } } },
    }),
    db.studentProgress.count({
      where: { userId: user.id, status: { in: ["COMPLETED", "MASTERED"] } },
    }),
    db.studentAttempt.count({
      where: { userId: user.id, status: { in: ["SUBMITTED", "EXPIRED"] } },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">AI Doubt Solver &amp; Study Planner</h1>
        <p className="text-sm text-muted-foreground">
          Get instant formula breakdowns, step-by-step explanations, and personalized study roadmaps.
        </p>
      </div>
      <AiTutorClient
        enrolledCodes={enrollments.map((e) => e.examination.code)}
        completedTopics={completedTopics}
        mockCount={mockCount}
      />
    </div>
  );
}
