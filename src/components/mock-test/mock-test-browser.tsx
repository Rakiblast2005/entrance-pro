"use client";
import { useState } from "react";
import Link from "next/link";
export function MockTestBrowser({ mocks, attempts }: { mocks: any[]; attempts: any[] }) {
  const [busy, setBusy] = useState<string | null>(null);
  async function start(id: string) { setBusy(id); const r = await fetch("/api/mock-tests/start", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mockTestId: id }) }); const d = await r.json().catch(() => null); if (r.ok && d?.attemptId) window.location.href = "/mock-tests/" + d.attemptId; else setBusy(null); }
  return (<div className="space-y-6">{mocks.map((m) => (<div key={m.id} className="rounded-lg border p-4 space-y-2"><p className="text-xs uppercase text-muted-foreground">{m.examCode} - {m.category}</p><h2 className="font-semibold">{m.title}</h2><button type="button" disabled={busy === m.id} onClick={() => start(m.id)} className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground disabled:opacity-50">Start Mock Test</button></div>))}{attempts.map((a) => (<div key={a.id} className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"><span>{a.title} ({a.status})</span><Link href={"/mock-tests/result/" + a.id} className="underline">Result</Link></div>))}</div>);
}