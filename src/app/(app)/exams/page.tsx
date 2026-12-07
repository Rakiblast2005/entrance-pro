import Link from "next/link";
import type { Metadata } from "next";
import { Archive, ArrowRight } from "lucide-react";
import { ArchiveNotice } from "@/components/exam/archive-notice";
import { VerificationBadge } from "@/components/verification-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/session";
import { LIFECYCLE_LABEL, formatDateRange, verifiedKeyDate } from "@/lib/exam-config/display";
import { getArchivedEnrollments, getEnrollments, ownerName } from "@/lib/exam-config/service";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "My Exams" };

export default async function MyExams() {
  const user = await requireUser("/exams");
  const [active, archived] = await Promise.all([getEnrollments(user.id), getArchivedEnrollments(user.id)]);
  const unacked = archived.filter((a) => !a.noticeAckAt).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl font-semibold tracking-tight">My exams</h1><p className="text-sm text-muted-foreground">Exams you are preparing for. Each keeps its own target date and score.</p></div>
        <Button asChild><Link href="/explore">Explore more exams <ArrowRight /></Link></Button>
      </div>

      {unacked > 0 && <ArchiveNotice count={unacked} />}

      {active.length === 0 ? (
        <Card><CardContent className="p-6 text-sm text-muted-foreground">You have not added any active exams. <Link href="/explore" className="text-primary hover:underline">Explore exams</Link> to get started.</CardContent></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {active.map((en) => {
            const ex = en.examination;
            const win = verifiedKeyDate(ex.keyDates, "EXAM_WINDOW") ?? verifiedKeyDate(ex.keyDates, "EXAM_DATE");
            return (
              <Card key={en.id} className="overflow-hidden">
                <div className="h-1.5" style={{ background: ex.accentColor }} />
                <CardHeader>
                  <div className="flex items-center justify-between gap-2"><CardTitle>{ex.code}</CardTitle>{en.isPrimary && <Badge>Primary</Badge>}</div>
                  <CardDescription>{ownerName(ex)}{en.stream ? ` · ${en.stream}` : ""}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <p className="text-muted-foreground">Your target date: {en.targetExamDate ? formatDate(en.targetExamDate) : "not set"}{en.targetScore ? ` · target score ${en.targetScore}` : ""}</p>
                  <p className="text-xs text-muted-foreground">Official exam date: {win ? `${formatDateRange(win)} (verified)` : "not verified"}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex gap-1.5"><Badge variant="muted">{LIFECYCLE_LABEL[ex.lifecycle]}</Badge><VerificationBadge status={ex.status as never} /></div>
                    <Link href={`/exams/${ex.slug}`} className="font-medium text-primary hover:underline">Open</Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {archived.length > 0 && (
        <section aria-labelledby="arch-h" className="space-y-2">
          <h2 id="arch-h" className="flex items-center gap-2 text-sm font-semibold text-muted-foreground"><Archive className="size-4" /> Archived enrolments (kept for your records)</h2>
          <ul className="space-y-2 text-sm">
            {archived.map((a) => (
              <li key={a.id} className="rounded-lg border bg-muted/40 p-3">
                <p className="font-medium">Placeholder exam (archived {a.archivedAt ? formatDate(a.archivedAt) : ""})</p>
                <p className="text-xs text-muted-foreground">{a.archiveReason}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
