import Link from "next/link";
import { CalendarClock, ExternalLink, GitCompare } from "lucide-react";
import { BookmarkButton } from "@/components/explore/bookmark-button";
import { VerificationBadge } from "@/components/verification-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CATEGORY_LABEL, LIFECYCLE_LABEL, NOT_VERIFIED, formatDateRange, verifiedCountdown, verifiedKeyDate } from "@/lib/exam-config/display";
import { ownerName } from "@/lib/exam-config/service";
import type { exploreExams } from "@/lib/exam-config/service";

type Row = Awaited<ReturnType<typeof exploreExams>>["rows"][number];

const Avail = ({ label, n, unit }: { label: string; n: number; unit: string }) => (
  <li className="flex justify-between gap-2"><span className="text-muted-foreground">{label}</span><span className={n ? "font-medium" : "text-muted-foreground"}>{n ? `${n} ${unit}` : "Not available yet"}</span></li>
);

export function ExamCard({ row }: { row: Row }) {
  const { exam: e } = row;
  const pattern = e.patterns[0];
  const subjects = [...new Set((pattern?.sections ?? []).map((s) => s.subject?.name ?? s.name))];
  const openDate = verifiedKeyDate(e.keyDates, "APPLICATION_OPEN");
  const closeDate = verifiedKeyDate(e.keyDates, "APPLICATION_CLOSE");
  const win = verifiedKeyDate(e.keyDates, "EXAM_WINDOW") ?? verifiedKeyDate(e.keyDates, "EXAM_DATE");
  const countdown = verifiedCountdown(e.keyDates);
  const applicationStatus = !openDate ? NOT_VERIFIED
    : closeDate?.startsOn && closeDate.startsOn.getTime() < Date.now() ? "Closed"
    : openDate.startsOn && openDate.startsOn.getTime() <= Date.now() ? "Open (verified)" : "Opens " + formatDateRange(openDate);
  const site = e.officialWebsite ?? e.admissionWebsite ?? e.university?.officialUrl ?? null;

  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="h-1.5" style={{ background: e.accentColor }} />
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <CardTitle className="truncate">{e.code}</CardTitle>
            <CardDescription className="line-clamp-2">{e.name}</CardDescription>
          </div>
          <BookmarkButton examinationId={e.id} initial={row.bookmarked} />
        </div>
        <p className="text-xs text-muted-foreground">{ownerName(e)}{e.state ? ` · ${e.state}` : ""}</p>
        <div className="flex flex-wrap gap-1.5 pt-1">
          <Badge variant="outline">{CATEGORY_LABEL[e.category]}</Badge>
          <Badge variant={e.lifecycle === "ACTIVE" ? "success" : e.lifecycle === "DISCONTINUED" ? "destructive" : "muted"}>{LIFECYCLE_LABEL[e.lifecycle]}</Badge>
          <VerificationBadge status={e.status as never} />
          {row.enrolled && <Badge>In my exams</Badge>}
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3 text-sm">
        <ul className="space-y-1 text-xs">
          <li className="flex justify-between gap-2"><span className="text-muted-foreground">Application</span><span>{applicationStatus}</span></li>
          <li className="flex justify-between gap-2"><span className="text-muted-foreground">Exam date</span><span className="text-right">{win ? formatDateRange(win) : "Date not verified"}</span></li>
          <li className="flex justify-between gap-2"><span className="text-muted-foreground">Subjects</span><span className="text-right">{subjects.length ? subjects.join(", ") : NOT_VERIFIED}</span></li>
          <Avail label="Syllabus" n={row.units} unit="units" />
          <Avail label="Mock tests" n={row.mocks} unit="tests" />
          <Avail label="Previous-year papers" n={row.papers} unit="verified papers" />
        </ul>
        {countdown && <p className="flex items-center gap-2 rounded-md bg-primary/10 px-3 py-2 text-primary"><CalendarClock className="size-4" /><span><strong className="tabular-nums">{countdown.days}</strong> days to the verified exam start ({countdown.label})</span></p>}
        {row.progress && <div><div className="mb-1 flex justify-between text-xs text-muted-foreground"><span>Preparation</span><span>{Math.round((row.progress.done / row.progress.total) * 100)}%</span></div><Progress value={(row.progress.done / row.progress.total) * 100} aria-label="Preparation progress" /></div>}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
          <Button asChild size="sm"><Link href={`/exams/${e.slug}`}>View details</Link></Button>
          {e.lifecycle !== "DISCONTINUED" && e.category !== "ADMISSION_PROCESS" && (
            <Button asChild size="sm" variant="outline"><Link href={`/exams/${e.slug}#enroll`}>{row.enrolled ? "Manage" : "Start preparation"}</Link></Button>
          )}
          {openDate && <Button asChild size="sm" variant="outline"><Link href={`/exams/${e.slug}#dates`}>Track application</Link></Button>}
          <Button asChild size="sm" variant="ghost"><Link href={`/compare?exams=${e.slug}`}><GitCompare /> Compare</Link></Button>
          {site && <a href={site} target="_blank" rel="noopener noreferrer" className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground hover:underline">Official site <ExternalLink className="size-3" /></a>}
        </div>
      </CardContent>
    </Card>
  );
}
