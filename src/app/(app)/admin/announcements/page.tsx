import { redirect } from "next/navigation";
import { Trash2 } from "lucide-react";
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
    db.announcement.findMany({ include: { examination: { select: { code: true } } }, orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="default" className="mb-1">Official Alerts &amp; Deadlines</Badge>
        <h1 className="text-2xl font-bold tracking-tight">2026 Announcements &amp; Alerts</h1>
        <p className="text-sm text-muted-foreground">Publish verified exam notices to student dashboards and remove sample or expired alerts.</p>
      </div>

      {msg === "announcement_published" && (
        <div className="rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-400">
          Verified 2026 announcement published.
        </div>
      )}
      {msg === "announcement_deleted" && (
        <div className="rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-400">
          Announcement removed.
        </div>
      )}
      {err && (
        <div className="rounded-md border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-400">
          Announcement title is required.
        </div>
      )}

      <Card>
        <CardHeader><CardTitle className="text-base">Publish Verified 2026 Exam Announcement</CardTitle></CardHeader>
        <CardContent>
          <form action="/api/admin/announcements" method="POST" className="space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-3">
              <select name="examinationId" className="rounded-md border bg-background px-3 py-2">
                <option value="">All Exams (Global Notice)</option>
                {exams.map((e) => <option key={e.id} value={e.id}>{e.code}</option>)}
              </select>
              <select name="category" className="rounded-md border bg-background px-3 py-2">
                <option value="APPLICATION_OPEN">Application Open</option>
                <option value="DEADLINE">Deadline</option>
                <option value="EXAM_DATE">Exam Date</option>
                <option value="ADMIT_CARD">Admit Card</option>
                <option value="SYLLABUS_CHANGE">Syllabus Change</option>
                <option value="PATTERN_CHANGE">Pattern Change</option>
                <option value="COUNSELLING">Counselling</option>
                <option value="RESULT">Result</option>
              </select>
              <input name="sourceUrl" type="url" placeholder="Official Source URL (https://...)" className="rounded-md border bg-background px-3 py-2" />
            </div>
            <input name="title" required placeholder="Announcement headline..." className="w-full rounded-md border bg-background px-3 py-2" />
            <textarea name="body" rows={2} placeholder="Official details, dates, and action steps..." className="w-full rounded-md border bg-background p-3" />
            <Button type="submit">Publish Verified Announcement</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Published &amp; Sample Notices ({announcements.length})</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          {announcements.length === 0 ? (
            <p className="text-muted-foreground">No announcements found.</p>
          ) : (
            announcements.map((a) => (
              <div key={a.id} className="flex items-start justify-between gap-4 rounded-md border p-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={a.isSample ? "muted" : "success"}>{a.isSample ? "SAMPLE DEMO" : a.status}</Badge>
                    {a.examination && <Badge variant="outline">{a.examination.code}</Badge>}
                    <span className="font-medium">{a.title}</span>
                  </div>
                  {a.body && <p className="text-xs text-muted-foreground">{a.body}</p>}
                </div>
                <form action="/api/admin/announcements" method="POST">
                  <input type="hidden" name="action" value="delete" />
                  <input type="hidden" name="id" value={a.id} />
                  <Button type="submit" size="sm" variant="ghost" className="text-rose-400 hover:text-rose-300">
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