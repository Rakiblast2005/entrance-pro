import { redirect } from "next/navigation";
import { AlertTriangle, BellRing, CheckCircle2, Megaphone, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminAnnouncementsPage({
  searchParams,
}: {
  searchParams: Promise<{ msg?: string; err?: string }>;
}) {
  const user = await requireUser("/admin/announcements");
  if (user.role !== "ADMIN") redirect("/dashboard");

  const { msg, err } = await searchParams;
  const [exams, announcements] = await Promise.all([
    db.examination.findMany({ where: { archivedAt: null }, orderBy: { code: "asc" } }),
    db.announcement.findMany({
      include: { examination: { select: { code: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const inputClass =
    "w-full rounded-lg border border-border/80 bg-background px-3 py-2 text-sm transition-colors focus:border-primary focus:outline-none";

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-border/60 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-0.5 text-xs font-medium text-primary">
            <BellRing className="size-3.5" aria-hidden />
            Official Alerts &amp; Deadlines
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            2026 Announcements &amp; Alerts
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Publish verified exam notices to student dashboards and remove sample or expired alerts.
          </p>
        </div>
        <Badge variant="outline" className="w-fit shrink-0 tabular-nums">
          {announcements.length} notices
        </Badge>
      </div>

      {/* Banners */}
      {msg === "announcement_published" && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>Verified 2026 announcement published.</span>
        </div>
      )}
      {msg === "announcement_deleted" && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>Announcement removed.</span>
        </div>
      )}
      {err && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
          <AlertTriangle className="size-4 shrink-0" />
          <span>Announcement title is required.</span>
        </div>
      )}

      {/* Publish Form */}
      <Card className="border-border/70">
        <CardHeader className="border-b border-border/60 pb-4">
          <CardTitle className="flex items-center gap-2 text-base font-semibold tracking-tight">
            <Megaphone className="size-4 text-primary" aria-hidden />
            Publish Verified 2026 Exam Announcement
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-5">
          <form action="/api/admin/announcements" method="POST" className="space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-3">
              <select
                name="examinationId"
                aria-label="Target Examination"
                className={inputClass}
              >
                <option value="">All Exams (Global Notice)</option>
                {exams.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.code}
                  </option>
                ))}
              </select>
              <select name="category" aria-label="Category" className={inputClass}>
                <option value="APPLICATION_OPEN">Application Open</option>
                <option value="DEADLINE">Deadline</option>
                <option value="EXAM_DATE">Exam Date</option>
                <option value="ADMIT_CARD">Admit Card</option>
                <option value="SYLLABUS_CHANGE">Syllabus Change</option>
                <option value="PATTERN_CHANGE">Pattern Change</option>
                <option value="COUNSELLING">Counselling</option>
                <option value="RESULT">Result</option>
              </select>
              <input
                name="sourceUrl"
                type="url"
                placeholder="Official Source URL (https://...)"
                className={inputClass}
              />
            </div>

            <input
              name="title"
              required
              placeholder="Announcement headline..."
              className={inputClass}
            />

            <textarea
              name="body"
              rows={2}
              placeholder="Official details, dates, and action steps..."
              className={`${inputClass} p-3`}
            />

            <Button type="submit" className="font-medium">
              Publish Verified Announcement
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Notices List */}
      <Card className="border-border/70">
        <CardHeader className="border-b border-border/60 pb-4">
          <CardTitle className="text-base font-semibold tracking-tight">
            Published &amp; Sample Notices ({announcements.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border/60 p-0 text-sm">
          {announcements.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">No announcements found.</div>
          ) : (
            announcements.map((a) => (
              <div
                key={a.id}
                className="flex items-start justify-between gap-4 p-4 transition-colors hover:bg-muted/30"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={a.isSample ? "muted" : "success"}>
                      {a.isSample ? "SAMPLE DEMO" : a.status}
                    </Badge>
                    {a.examination && (
                      <Badge variant="outline" className="font-mono text-[11px]">
                        {a.examination.code}
                      </Badge>
                    )}
                    <span className="font-medium text-foreground">{a.title}</span>
                  </div>
                  {a.body && (
                    <p className="text-xs leading-relaxed text-muted-foreground">{a.body}</p>
                  )}
                </div>
                <form action="/api/admin/announcements" method="POST" className="shrink-0">
                  <input type="hidden" name="action" value="delete" />
                  <input type="hidden" name="id" value={a.id} />
                  <Button
                    type="submit"
                    size="sm"
                    variant="ghost"
                    aria-label="Delete announcement"
                    className="text-rose-500 hover:bg-rose-500/10 hover:text-rose-400"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </form>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}