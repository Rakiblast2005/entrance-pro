import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { Archive, Building2, CalendarClock, ChevronLeft, ExternalLink, FlaskConical, GitCompare, Library, Ban } from "lucide-react";
import dynamic from "next/dynamic";
const EnrollForm = dynamic(() => import("@/components/exam/enroll-form").then(m => m.EnrollForm));
const PatternExplorer = dynamic(() => import("@/components/exam/pattern-explorer").then(m => m.PatternExplorer));
import { VerificationBadge } from "@/components/verification-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { CATEGORY_LABEL, FACT_LABEL, KEY_DATE_LABEL, LIFECYCLE_LABEL, NOT_VERIFIED, formatDateRange } from "@/lib/exam-config/display";
import { getExamBySlug, ownerName, resolveExamSlug } from "@/lib/exam-config/service";
import { formatDate, toDateInput } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const exam = await getExamBySlug((await params).slug.toLowerCase());
  return { title: exam ? `${exam.code} overview` : "Examination" };
}

const Src = ({ url }: { url: string | null }) => url ? <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-primary hover:underline">Source <ExternalLink className="size-3" /></a> : <span className="text-xs text-muted-foreground">No source</span>;

export default async function ExamOverview({ params }: Props) {
  const { slug: raw } = await params;
  const user = await requireUser(`/exams/${raw}`);
  const resolved = await resolveExamSlug(raw);
  if (!resolved) notFound();
  if (resolved !== raw) redirect(`/exams/${resolved}`); // former slug / alias

  const exam = await getExamBySlug(resolved);
  if (!exam) notFound();
  const [enrollment, syllabus, bookmarked] = await Promise.all([
    db.studentExam.findUnique({ where: { userId_examinationId: { userId: user.id, examinationId: exam.id } } }),
    db.syllabus.findFirst({ where: { examinationId: exam.id }, orderBy: { version: "desc" }, include: { _count: { select: { units: true } } } }),
    db.bookmarkedExam.findUnique({ where: { userId_examinationId: { userId: user.id, examinationId: exam.id } }, select: { id: true } }),
  ]);
  const pattern = exam.patterns[0];
  const patternStatus = (pattern?.status ?? exam.status) as "VERIFIED" | "PENDING" | "UNVERIFIED" | "SAMPLE" | "ARCHIVED";
  const sections = pattern?.sections.map((s) => ({
    id: s.id, name: s.name, subject: s.subject?.name ?? null, stream: s.stream, questionCount: s.questionCount,
    marksPerQuestion: s.marksPerQuestion, negativeMarks: s.negativeMarks, questionType: s.questionType,
  }));
  const archived = exam.lifecycle === "ARCHIVED";
  const discontinued = exam.lifecycle === "DISCONTINUED";
  const process = exam.category === "ADMISSION_PROCESS";
  const canEnroll = !archived && !discontinued && !process;
  const campuses = exam.university?.campuses ?? [];
  const aliases = exam.aliases.filter((a) => a.kind !== "INCORRECT_LEGACY" && a.alias.toLowerCase() !== exam.code.toLowerCase());
  const links = [["Official website", exam.officialWebsite], ["Admissions website", exam.admissionWebsite], ["Source page", exam.sourceUrl], ["University site", exam.university?.officialUrl]].filter(([, u]) => u) as [string, string][];

  return (
    <div className="space-y-6">
      <Link href="/explore" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft className="size-4" /> Explore exams</Link>

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{exam.code}</h1>
          <p className="text-muted-foreground">{exam.fullName ?? exam.name}</p>
          <p className="mt-1 text-sm text-muted-foreground">{ownerName(exam)}{exam.state ? ` · ${exam.state}` : ""}</p>
          {aliases.length > 0 && <p className="mt-1 text-xs text-muted-foreground">Also known as: {aliases.map((a) => a.alias).join(", ")}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{CATEGORY_LABEL[exam.category]}</Badge>
          <Badge variant={exam.lifecycle === "ACTIVE" ? "success" : discontinued ? "destructive" : "muted"}>{LIFECYCLE_LABEL[exam.lifecycle]}</Badge>
          <VerificationBadge status={exam.status as never} />
          <Button asChild size="sm" variant="outline"><Link href={`/compare?exams=${exam.slug}`}><GitCompare /> Compare</Link></Button>
        </div>
      </header>

      {archived && <div role="note" className="flex gap-3 rounded-lg border p-4 text-sm"><Archive className="mt-0.5 size-5 shrink-0" /><div><p className="font-medium">Archived</p><p className="text-muted-foreground">{exam.archiveReason ?? "This record is archived and kept only for history."}</p></div></div>}
      {discontinued && <div role="note" className="flex gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm"><Ban className="mt-0.5 size-5 shrink-0 text-destructive" /><div><p className="font-medium">Discontinued</p><p className="text-muted-foreground">{exam.description}</p></div></div>}
      {process && <div role="note" className="rounded-lg border bg-muted/40 p-4 text-sm"><p className="font-medium">Admission process – not an entrance examination</p><p className="text-muted-foreground">Counselling tools (rank/cutoff analysis, preference lists) are planned once verified cutoff data is imported. Nothing is estimated until then.</p></div>}

      {exam.status !== "VERIFIED" && !archived && (
        <div role="note" className="flex gap-3 rounded-lg border border-warning/40 bg-warning/10 p-4 text-sm">
          <FlaskConical className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div><p className="font-medium">{exam.status === "SAMPLE" ? "Sample data – not official" : "This record is not fully verified"}</p><p className="mt-0.5 text-muted-foreground">{exam.notes ?? "Confirm every detail on the official website before relying on it."}</p></div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-6">
          {exam.description && !discontinued && <p className="text-sm text-muted-foreground">{exam.description}</p>}

          {pattern && sections ? (
            <section className="space-y-3" aria-labelledby="pat-h">
              <div className="flex flex-wrap items-center gap-2"><h2 id="pat-h" className="text-lg font-semibold">Exam pattern</h2><VerificationBadge status={patternStatus as never} /><span className="text-xs text-muted-foreground">{pattern.label}{pattern.academicYear ? ` · ${pattern.academicYear}` : ""}</span></div>
              {pattern.notes && <p className="text-sm text-muted-foreground">{pattern.notes}</p>}
              <PatternExplorer sections={sections} streams={exam.streamOptions} defaultStream={enrollment?.stream ?? null} durationMinutes={pattern.durationMinutes} negativeMarking={pattern.negativeMarking} accent={exam.accentColor} />
            </section>
          ) : (
            !archived && !process && <Card><CardContent className="p-6 text-sm text-muted-foreground">No exam pattern is configured for {exam.code} yet ({NOT_VERIFIED}). It appears here after an administrator adds and verifies it – mock tests will not claim to reproduce it until then.</CardContent></Card>
          )}

          <section id="dates" className="scroll-mt-20 space-y-3" aria-labelledby="dates-h">
            <h2 id="dates-h" className="flex items-center gap-2 text-lg font-semibold"><CalendarClock className="size-5" /> Key dates</h2>
            {exam.keyDates.length === 0 ? <Card><CardContent className="p-5 text-sm text-muted-foreground">No dates on record. Dates appear only after they are verified against an official source.</CardContent></Card> : (
              <Card><CardContent className="overflow-x-auto p-0">
                <table className="w-full min-w-[34rem] text-sm"><thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="p-3 font-medium">Event</th><th className="p-3 font-medium">Date</th><th className="p-3 font-medium">Status</th><th className="p-3 font-medium">Source</th></tr></thead>
                  <tbody>{exam.keyDates.map((k) => (
                    <tr key={k.id} className="border-b last:border-0 align-top">
                      <td className="p-3"><p className="font-medium">{KEY_DATE_LABEL[k.kind]} <span className="text-xs font-normal text-muted-foreground">({k.academicYear})</span></p>{k.label && <p className="text-xs text-muted-foreground">{k.label}</p>}</td>
                      <td className="p-3 tabular-nums">{formatDateRange(k)}</td>
                      <td className="p-3"><VerificationBadge status={k.status as never} />{k.verifiedAt && <p className="mt-1 text-xs text-muted-foreground">Verified {formatDate(k.verifiedAt)}</p>}</td>
                      <td className="p-3"><Src url={k.sourceUrl} /><p className="text-xs text-muted-foreground">{k.sourceAuthority}</p></td>
                    </tr>))}</tbody></table>
              </CardContent></Card>
            )}
          </section>

          {exam.facts.length > 0 && (
            <section className="space-y-3" aria-labelledby="facts-h">
              <h2 id="facts-h" className="text-lg font-semibold">Details &amp; eligibility</h2>
              <Card><CardContent className="divide-y p-0">
                {exam.facts.map((f) => (
                  <div key={f.id} className="grid gap-1 p-4 text-sm sm:grid-cols-[11rem_1fr]">
                    <p className="font-medium">{FACT_LABEL[f.key] ?? f.key}{f.academicYear && <span className="text-xs font-normal text-muted-foreground"> ({f.academicYear})</span>}</p>
                    <div className="space-y-1"><p>{f.value}</p><div className="flex flex-wrap items-center gap-2"><VerificationBadge status={f.status as never} /><Src url={f.sourceUrl} /></div></div>
                  </div>))}
              </CardContent></Card>
            </section>
          )}

          {campuses.length > 0 && (
            <section className="space-y-3" aria-labelledby="campus-h">
              <h2 id="campus-h" className="flex items-center gap-2 text-lg font-semibold"><Building2 className="size-5" /> Campuses &amp; B.Tech programmes</h2>
              <p className="text-sm text-muted-foreground">Campuses do not offer identical programmes. Campus names come from the official admissions page; programme lists per campus are <strong>pending confirmation</strong> against the 2027 information handbook (the source page mixes admission years).</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {campuses.map((c) => (
                  <Card key={c.id}>
                    <CardHeader className="pb-2"><div className="flex items-start justify-between gap-2"><CardTitle>{c.name}</CardTitle><VerificationBadge status={c.status as never} /></div><CardDescription>{[c.city, c.state].filter(Boolean).join(", ")}</CardDescription></CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      {c.programmes.length === 0 ? <p className="text-muted-foreground">Programme list not loaded.</p> : (
                        <><p className="text-xs text-muted-foreground">{c.programmes.length} programmes listed (unconfirmed)</p>
                          <ul className="space-y-0.5 text-xs">{c.programmes.map((p) => <li key={p.id}>B.Tech {p.programme.name}</li>)}</ul></>)}
                    </CardContent>
                  </Card>))}
              </div>
            </section>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Card><CardHeader><CardTitle className="flex items-center gap-2"><Library className="size-4" /> Syllabus</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm"><VerificationBadge status={(syllabus?.status ?? "PENDING") as never} />
                <p className="text-muted-foreground">{syllabus && syllabus._count.units > 0 ? `${syllabus._count.units} units loaded.` : "Syllabus not loaded yet (Phase 4). It will be built from the official syllabus."}</p></CardContent></Card>
            <Card><CardHeader><CardTitle>Official links</CardTitle></CardHeader>
              <CardContent className="space-y-1.5 text-sm">{links.length ? links.map(([l, u]) => <a key={l} href={u} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary hover:underline">{l} <ExternalLink className="size-3" /></a>) : <p className="text-muted-foreground">No verified official link yet.</p>}
                {exam.verifiedAt && <p className="pt-1 text-xs text-muted-foreground">Last verified: {formatDate(exam.verifiedAt)}</p>}</CardContent></Card>
          </div>
        </div>

        <aside id="enroll" className="scroll-mt-20 lg:sticky lg:top-20 lg:self-start">
          <Card>
            <CardHeader><CardTitle>{enrollment ? "Your settings" : "Prepare for this exam"}</CardTitle><CardDescription>{canEnroll ? (enrollment ? "Update your target date or score." : "Add it to your dashboard.") : "Not available for enrolment."}</CardDescription></CardHeader>
            <CardContent>
              {canEnroll ? (
                <EnrollForm examinationId={exam.id} streamOptions={exam.streamOptions} maxScore={pattern?.totalMarks ?? undefined}
                  existing={enrollment && !enrollment.archivedAt ? { stream: enrollment.stream, targetExamDate: toDateInput(enrollment.targetExamDate), targetScore: enrollment.targetScore, isPrimary: enrollment.isPrimary } : null} />
              ) : <p className="text-sm text-muted-foreground">{archived ? "This record is archived." : discontinued ? "This examination is discontinued." : "Admission processes are not enrolled like exams."}</p>}
              {bookmarked && <p className="mt-3 text-xs text-muted-foreground">Bookmarked ✓</p>}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
