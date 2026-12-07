import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { ExamCard } from "@/components/explore/exam-card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { requireUser } from "@/lib/auth/session";
import { CATEGORY_LABEL } from "@/lib/exam-config/display";
import { exploreExams } from "@/lib/exam-config/service";

export const metadata: Metadata = { title: "Explore Exams" };

type SP = Promise<{ q?: string; category?: string; state?: string; lifecycle?: string }>;

export default async function ExplorePage({ searchParams }: { searchParams: SP }) {
  const user = await requireUser("/explore");
  const sp = await searchParams;
  const { rows, states, legacyHint } = await exploreExams(sp, user.id);
  const filtered = !!(sp.q || sp.category || sp.state || sp.lifecycle);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Explore exams</h1>
        <p className="text-sm text-muted-foreground">Engineering entrance examinations and admission processes across India. Entries are labelled until verified against official sources – nothing here is guessed.</p>
      </div>

      <form method="get" className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]" role="search">
        <div className="space-y-1.5"><Label htmlFor="q">Search</Label><Input id="q" name="q" defaultValue={sp.q ?? ""} placeholder="Exam, university or authority" /></div>
        <div className="space-y-1.5"><Label htmlFor="category">Category</Label>
          <Select id="category" name="category" defaultValue={sp.category ?? ""}><option value="">All categories</option>{Object.entries(CATEGORY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></div>
        <div className="space-y-1.5"><Label htmlFor="state">State</Label>
          <Select id="state" name="state" defaultValue={sp.state ?? ""}><option value="">All states</option>{states.map((s) => <option key={s} value={s}>{s}</option>)}</Select></div>
        <div className="space-y-1.5"><Label htmlFor="lifecycle">Status</Label>
          <Select id="lifecycle" name="lifecycle" defaultValue={sp.lifecycle ?? ""}><option value="">All statuses</option><option value="ACTIVE">Active</option><option value="UPCOMING">Upcoming</option><option value="UNVERIFIED">Unverified</option><option value="DISCONTINUED">Discontinued</option></Select></div>
        <div className="flex items-end gap-2"><Button type="submit"><Search /> Search</Button>{filtered && <Button asChild variant="ghost"><Link href="/explore">Clear</Link></Button>}</div>
      </form>

      {legacyHint && (
        <p role="note" className="rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-sm">
          “{legacyHint.alias}” was an earlier mislabel in ENTRANCE PRO. The Amrita engineering exam is <strong>{legacyHint.code}</strong> – shown below.
        </p>
      )}

      <p className="text-sm text-muted-foreground" aria-live="polite">{rows.length} {rows.length === 1 ? "result" : "results"}{filtered ? " for your filters" : ""}.</p>
      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">No examinations match. Try clearing a filter.</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{rows.map((r) => <ExamCard key={r.exam.id} row={r} />)}</div>
      )}
    </div>
  );
}
