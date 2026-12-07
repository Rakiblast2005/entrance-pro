import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { ComparePicker } from "@/components/explore/compare-picker";
import { VerificationBadge } from "@/components/verification-badge";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { CATEGORY_LABEL, LIFECYCLE_LABEL, NOT_AVAILABLE, NOT_VERIFIED, anyKeyDate, fact, formatDateRange } from "@/lib/exam-config/display";
import { compareExams } from "@/lib/exam-config/service";

export const metadata: Metadata = { title: "Compare Exams" };
type Exam = Awaited<ReturnType<typeof compareExams>>[number];

const Unknown = ({ text = NOT_VERIFIED }: { text?: string }) => <span className="text-muted-foreground">{text}</span>;
const Val = ({ v, status }: { v?: string | null; status?: string }) => v
  ? <div className="space-y-1"><p>{v}</p>{status && status !== "VERIFIED" && <VerificationBadge status={status as never} />}</div>
  : <Unknown />;

function dateCell(e: Exam, kinds: string[]) {
  const hits = kinds.flatMap((k) => { const d = anyKeyDate(e.keyDates, k); return d ? e.keyDates.filter((x) => x.kind === k && x.academicYear === d.academicYear) : []; });
  if (!hits.length) return <Unknown />;
  const status = hits.every((h) => h.status === "VERIFIED") ? "VERIFIED" : "PENDING";
  return <div className="space-y-1"><p className="tabular-nums">{hits.map(formatDateRange).join(" · ")}</p>{status !== "VERIFIED" && <p className="text-xs text-muted-foreground">Reported – not verified</p>}<VerificationBadge status={status} /></div>;
}

function rows(exams: Exam[]): { label: string; cells: React.ReactNode[] }[] {
  const pat = (e: Exam) => e.patterns[0];
  const patCell = (e: Exam, v: string | null) => v === null ? <Unknown /> : <div className="space-y-1"><p>{v}</p>{pat(e)?.status !== "VERIFIED" && <VerificationBadge status={(pat(e)?.status ?? "PENDING") as never} />}</div>;
  const f = (e: Exam, key: string) => { const x = fact(e.facts, key); return <Val v={x?.value} status={x?.status} />; };
  return [
    { label: "Conducting authority", cells: exams.map((e) => e.conductingAuthority ?? e.university?.name ? <Val key={e.id} v={e.conductingAuthority ?? e.university?.name} status={e.status === "VERIFIED" ? undefined : "PENDING"} /> : <Unknown key={e.id} />) },
    { label: "Category", cells: exams.map((e) => CATEGORY_LABEL[e.category]) },
    { label: "Status", cells: exams.map((e) => LIFECYCLE_LABEL[e.lifecycle]) },
    { label: "Verification", cells: exams.map((e) => <VerificationBadge key={e.id} status={e.status as never} />) },
    { label: "Participating institutions", cells: exams.map((e) => e.university ? <span key={e.id}>{e.university.name}</span> : <Unknown key={e.id} text={NOT_AVAILABLE} />) },
    { label: "Participating campuses", cells: exams.map((e) => e.university?.campuses.length ? <span key={e.id}>{e.university.campuses.map((c) => c.name).join(", ")}</span> : <Unknown key={e.id} text={NOT_AVAILABLE} />) },
    { label: "B.Tech programmes", cells: exams.map((e) => { const ids = new Set((e.university?.campuses ?? []).flatMap((c) => c.programmes.map((p) => p.programmeId))); return ids.size ? <span key={e.id}>{ids.size} distinct (campus-wise lists unconfirmed)</span> : <Unknown key={e.id} text={NOT_AVAILABLE} />; }) },
    { label: "Exam mode", cells: exams.map((e) => { const x = fact(e.facts, "mode"); return <Val key={e.id} v={x?.value ?? e.mode} status={x?.status ?? (e.mode ? "PENDING" : undefined)} />; }) },
    { label: "Eligibility", cells: exams.map((e) => <div key={e.id}>{f(e, "eligibility_note")}</div>) },
    { label: "Application fee", cells: exams.map((e) => <div key={e.id}>{f(e, "application_fee")}</div>) },
    { label: "Application opens", cells: exams.map((e) => <div key={e.id}>{dateCell(e, ["APPLICATION_OPEN"])}</div>) },
    { label: "Application closes", cells: exams.map((e) => <div key={e.id}>{dateCell(e, ["APPLICATION_CLOSE"])}</div>) },
    { label: "Exam date / window", cells: exams.map((e) => <div key={e.id}>{dateCell(e, ["EXAM_WINDOW", "EXAM_DATE"])}</div>) },
    { label: "Duration", cells: exams.map((e) => <div key={e.id}>{patCell(e, pat(e) ? `${pat(e).durationMinutes} min` : null)}</div>) },
    { label: "Number of questions", cells: exams.map((e) => <div key={e.id}>{patCell(e, pat(e) ? String(pat(e).totalQuestions) : null)}</div>) },
    { label: "Maximum marks", cells: exams.map((e) => <div key={e.id}>{patCell(e, pat(e)?.totalMarks != null ? String(pat(e).totalMarks) : null)}</div>) },
    { label: "Negative marking", cells: exams.map((e) => <div key={e.id}>{patCell(e, pat(e) ? (pat(e).negativeMarking ? "Yes" : "No") : null)}</div>) },
    { label: "Subjects", cells: exams.map((e) => <div key={e.id}>{patCell(e, pat(e) ? [...new Set(pat(e).sections.map((s) => s.subject?.name ?? s.name))].join(", ") : null)}</div>) },
    { label: "Question types", cells: exams.map((e) => <div key={e.id}>{patCell(e, pat(e) ? [...new Set(pat(e).sections.map((s) => s.questionType.replace(/_/g, " ").toLowerCase()))].join(", ") : null)}</div>) },
    { label: "Syllabus overlap", cells: exams.map((e) => <Unknown key={e.id} text="Not available – syllabus not loaded yet" />) },
    { label: "Counselling process", cells: exams.map((e) => <div key={e.id}>{f(e, "counselling")}</div>) },
    { label: "Official sources", cells: exams.map((e) => { const l = [["Official site", e.officialWebsite], ["Admissions", e.admissionWebsite], ["Source", e.sourceUrl]].filter(([, u]) => u) as [string, string][];
      return l.length ? <ul key={e.id} className="space-y-1">{l.map(([n, u]) => <li key={n}><a href={u} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">{n} <ExternalLink className="size-3" /></a></li>)}</ul> : <Unknown key={e.id} />; }) },
  ];
}

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ exams?: string }> }) {
  await requireUser("/compare");
  const slugs = ((await searchParams).exams ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean).slice(0, 5);
  const [exams, options] = await Promise.all([
    slugs.length ? compareExams(slugs) : Promise.resolve([] as Exam[]),
    db.examination.findMany({ where: { isActive: true, lifecycle: { not: "ARCHIVED" } }, select: { slug: true, code: true, name: true }, orderBy: { code: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-semibold tracking-tight">Compare exams</h1>
        <p className="text-sm text-muted-foreground">Side-by-side facts for 2–5 examinations. Missing information is shown as “Not verified” or “Not available”. We never invent difficulty rankings or acceptance rates.</p></div>
      <ComparePicker options={options} selected={exams.map((e) => e.slug)} />
      {exams.length === 1 && <p className="text-sm text-muted-foreground">Add at least one more exam to compare with {exams[0].code}.</p>}
      {exams.length >= 2 && (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[40rem] text-sm">
            <thead><tr className="border-b bg-muted/50 text-left">
              <th scope="col" className="sticky left-0 z-10 w-44 bg-muted p-3 text-xs font-medium text-muted-foreground">Parameter</th>
              {exams.map((e) => <th scope="col" key={e.id} className="min-w-52 p-3"><Link href={`/exams/${e.slug}`} className="text-base font-semibold hover:underline">{e.code}</Link><p className="text-xs font-normal text-muted-foreground">{e.name}</p></th>)}
            </tr></thead>
            <tbody>
              {rows(exams).map((r) => (
                <tr key={r.label} className="border-b align-top last:border-0">
                  <th scope="row" className="sticky left-0 z-10 bg-card p-3 text-left text-xs font-medium text-muted-foreground">{r.label}</th>
                  {r.cells.map((c, i) => <td key={exams[i].id} className="p-3">{c}</td>)}
                </tr>))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
