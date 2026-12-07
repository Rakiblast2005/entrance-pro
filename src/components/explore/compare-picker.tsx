"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { GitCompare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

type Opt = { slug: string; code: string; name: string };

export function ComparePicker({ options, selected }: { options: Opt[]; selected: string[] }) {
  const router = useRouter();
  const [sel, setSel] = useState<string[]>(selected);
  const [q, setQ] = useState("");
  const shown = useMemo(() => options.filter((o) => (o.code + " " + o.name).toLowerCase().includes(q.toLowerCase())), [options, q]);
  const toggle = (slug: string) => setSel((s) => s.includes(slug) ? s.filter((x) => x !== slug) : s.length >= 5 ? s : [...s, slug]);
  return (
    <div className="space-y-3 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-48 flex-1 space-y-1.5"><Label htmlFor="cq">Find an exam</Label><Input id="cq" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type to filter…" /></div>
        <Button disabled={sel.length < 2} onClick={() => router.push(`/compare?exams=${sel.join(",")}`)}><GitCompare /> Compare {sel.length} {sel.length === 1 ? "exam" : "exams"}</Button>
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">Select 2 to 5 examinations. {sel.length >= 5 && "Maximum reached."}</p>
      <ul className="grid max-h-56 gap-1 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3" role="listbox" aria-multiselectable>
        {shown.map((o) => (
          <li key={o.slug}>
            <label className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted">
              <input type="checkbox" className="size-4 accent-[var(--primary)]" checked={sel.includes(o.slug)} onChange={() => toggle(o.slug)} disabled={!sel.includes(o.slug) && sel.length >= 5} />
              <span className="font-medium">{o.code}</span><span className="truncate text-muted-foreground">{o.name}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
