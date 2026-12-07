import { ShieldCheck } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function UpdatesPage() {
  await requireUser("/updates");

  const announcements = await db.announcement.findMany({
    include: { examination: { select: { code: true, name: true } } },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">2026 Exam Pattern &amp; Official Updates</h1>
        <p className="text-sm text-muted-foreground">
          Verified changes to marking schemes, syllabus weightage, and counselling schedules.
        </p>
      </div>

      <div className="space-y-4">
        {announcements.map((a) => (
          <Card key={a.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {a.examination && <Badge variant="outline">{a.examination.code}</Badge>}
                  <Badge variant="muted">{a.category.replace("_", " ")}</Badge>
                </div>
                <span className="flex items-center gap-1 text-xs text-emerald-500">
                  <ShieldCheck className="size-3.5" /> {a.status}
                </span>
              </div>
              <CardTitle className="pt-1 text-base">{a.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {a.body}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
