"use client";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { computeTotals, sectionsForStream } from "@/lib/exam-config/schema";

export type SectionView = {
  id: string; name: string; subject: string | null; stream: string | null; questionCount: number;
  marksPerQuestion: number | null; negativeMarks: number; questionType: string;
};

export function PatternExplorer({ sections, streams, defaultStream, durationMinutes, negativeMarking, accent }: {
  sections: SectionView[]; streams: string[]; defaultStream: string | null; durationMinutes: number; negativeMarking: boolean; accent: string;
}) {
  const [stream, setStream] = useState<string | null>(defaultStream ?? streams[0] ?? null);
  const shown = sectionsForStream(sections, stream);
  const totals = computeTotals(sections, stream);
  const marksKnown = totals.marks !== null;
  const chart = shown.map((s) => ({ name: s.name, value: marksKnown ? s.questionCount * (s.marksPerQuestion as number) : s.questionCount }));

  const tiles = [
    ["Duration", `${durationMinutes} min`],
    ["Questions", String(totals.questions)],
    ["Total marks", totals.marks === null ? "Not verified" : String(totals.marks)],
    ["Negative marking", negativeMarking ? "Yes" : "No"],
  ];

  return (
    <div className="space-y-4">
      {streams.length > 0 && (
        <div role="tablist" aria-label="Stream" className="inline-flex rounded-lg border bg-muted p-1">
          {streams.map((s) => (
            <button key={s} role="tab" aria-selected={stream === s} onClick={() => setStream(s)}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${stream === s ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
              {s === "PCM" ? "PCM (Mathematics)" : s === "PCB" ? "PCB (Biology)" : s}
            </button>
          ))}
        </div>
      )}
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiles.map(([k, v]) => (
          <Card key={k}><CardContent className="p-4"><dd className="text-xl font-bold tabular-nums">{v}</dd><dt className="text-xs text-muted-foreground">{k}</dt></CardContent></Card>
        ))}
      </dl>

      <Card>
        <CardHeader><CardTitle>Sections</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[32rem] text-sm">
            <thead><tr className="border-b text-left text-xs text-muted-foreground">
              <th className="py-2 pr-3 font-medium">Section</th><th className="px-3 font-medium">Questions</th><th className="px-3 font-medium">Marks / Q</th>
              <th className="px-3 font-medium">Negative</th><th className="px-3 font-medium">Type</th><th className="pl-3 text-right font-medium">Section marks</th>
            </tr></thead>
            <tbody>
              {shown.map((s) => (
                <tr key={s.id} className="border-b last:border-0">
                  <td className="py-2.5 pr-3 font-medium">{s.name}{s.stream && <Badge variant="muted" className="ml-2">{s.stream}</Badge>}</td>
                  <td className="px-3 tabular-nums">{s.questionCount}</td>
                  <td className="px-3 tabular-nums">{s.marksPerQuestion ?? "Not verified"}</td>
                  <td className="px-3 tabular-nums">{s.negativeMarks > 0 ? `−${s.negativeMarks}` : "None"}</td>
                  <td className="px-3 text-muted-foreground">{s.questionType.replace(/_/g, " ").toLowerCase()}</td>
                  <td className="pl-3 text-right tabular-nums">{s.marksPerQuestion === null ? "Not verified" : s.questionCount * s.marksPerQuestion}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{marksKnown ? "Marks distribution" : "Question distribution (marks not verified)"}</CardTitle></CardHeader>
        <CardContent>
          <div className="h-56" role="img" aria-label="Bar chart of marks per section">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart} margin={{ left: -16, right: 8, top: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} formatter={(v) => [v, marksKnown ? "Marks" : "Questions"]} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>{chart.map((_, i) => <Cell key={i} fill={accent} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
