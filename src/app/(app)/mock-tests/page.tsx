import Link from "next/link";
import { Clock, FileCheck2, Play } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function MockTestsPage() {
  const user = await requireUser("/mock-tests");

  const mocks = await db.mockTest.findMany({
    include: {
      examination: { select: { code: true, name: true } },
      _count: { select: { questions: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  const attempts = await db.studentAttempt.findMany({
    where: { userId: user.id },
    include: { mockTest: { include: { examination: { select: { code: true } } } } },
    orderBy: { startedAt: "desc" },
    take: 10,
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">CBT Mock Test Center</h1>
        <p className="text-sm text-muted-foreground">
          Take timed computer-based tests with server-validated deadlines, negative marking, and detailed analytics.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {mocks.map((m) => (
          <Card key={m.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <Badge variant="outline">{m.examination.code}</Badge>
                <Badge variant="muted">{m.category}</Badge>
              </div>
              <CardTitle className="pt-2 text-lg">{m.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><FileCheck2 className="size-3.5" /> {m._count.questions} Questions</span>
                <span className="flex items-center gap-1"><Clock className="size-3.5" /> {m.durationMinutes} Mins</span>
                <span>Max Marks: {m.totalMarks}</span>
              </div>
              <form action="/api/mock-tests/start" method="POST">
                <Button asChild className="w-full">
                  <Link href={`/mock-tests/${m.id}`}>
                    <Play className="mr-1.5 size-4" /> Start / Resume Test
                  </Link>
                </Button>
              </form>
            </CardContent>
          </Card>
        ))}
      </div>

      {attempts.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Recent Attempts</h2>
          <div className="space-y-2">
            {attempts.map((a) => (
              <Card key={a.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="font-medium">{a.mockTest.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {a.mockTest.examination.code} · {new Date(a.startedAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {a.status === "IN_PROGRESS" ? (
                      <Button size="sm" asChild><Link href={`/mock-tests/${a.mockTestId}`}>Resume</Link></Button>
                    ) : (
                      <>
                        <Badge variant="muted">Score: {a.score ?? 0} / {a.mockTest.totalMarks}</Badge>
                        <Button size="sm" variant="outline" asChild>
                          <Link href={`/mock-tests/result/${a.id}`}>View Analysis</Link>
                        </Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

