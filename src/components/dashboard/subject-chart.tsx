"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function SubjectChart({ data }: { data: { subject: string; accuracy: number; attempted: number }[] }) {
  return (
    <div className="h-56 w-full" role="img" aria-label="Subject-wise accuracy bar chart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ left: -16, right: 8, top: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="subject" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
          <YAxis domain={[0, 100]} unit="%" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
          <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} formatter={(v) => [`${v}%`, "Accuracy"]} />
          <Bar dataKey="accuracy" fill="var(--primary)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
