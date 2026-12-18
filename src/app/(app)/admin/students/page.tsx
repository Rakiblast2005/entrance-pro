import { redirect } from "next/navigation";
import { AlertTriangle, GraduationCap } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { db as prisma } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExportPdfButton } from "./ExportPdfButton";

export const dynamic = "force-dynamic";

type StuRow = {
  id: string;
  name: string | null;
  email: string;
  school: string | null;
  city: string | null;
  prep: string | null;
  hrs: number | null;
  attempts_count: number;
  progress_entries: number;
  completed_entries: number;
};

type ColRow = {
  table_name: string;
  column_name: string;
};

export default async function AdminStudentsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/dashboard");

  let students: StuRow[] = [];
  let loadError: string | null = null;

  try {
    const cols = await prisma.$queryRawUnsafe<ColRow[]>(
      `SELECT table_name::text AS table_name, column_name::text AS column_name
       FROM information_schema.columns
       WHERE table_schema = 'public'
         AND table_name = ANY($1::text[])`,
      ["student_progress", "student_attempts"]
    );
    const colSet = new Set(cols.map((c) => `${c.table_name}.${c.column_name}`));

    let completedSubquery = "0::int";
    if (colSet.has("student_progress.user_id")) {
      if (colSet.has("student_progress.completed")) {
        completedSubquery = `(SELECT COUNT(*)::int FROM "public"."student_progress" spr2 WHERE spr2.user_id = u.id AND spr2.completed = true)`;
      } else if (colSet.has("student_progress.is_completed")) {
        completedSubquery = `(SELECT COUNT(*)::int FROM "public"."student_progress" spr2 WHERE spr2.user_id = u.id AND spr2.is_completed = true)`;
      } else if (colSet.has("student_progress.status")) {
        completedSubquery = `(SELECT COUNT(*)::int FROM "public"."student_progress" spr2 WHERE spr2.user_id = u.id AND LOWER(spr2.status::text) IN ('completed', 'done'))`;
      }
    }

    const attemptsSubquery = colSet.has("student_attempts.user_id")
      ? `(SELECT COUNT(*)::int FROM "public"."student_attempts" sa WHERE sa.user_id = u.id)`
      : "0::int";

    const progressSubquery = colSet.has("student_progress.user_id")
      ? `(SELECT COUNT(*)::int FROM "public"."student_progress" spr WHERE spr.user_id = u.id)`
      : "0::int";

    const sql = `
      SELECT
        u.id::text AS id,
        u.name,
        u.email,
        sp.school,
        sp.city,
        sp.preparation_level::text AS prep,
        sp.study_hours_per_day::float AS hrs,
        ${attemptsSubquery} AS attempts_count,
        ${progressSubquery} AS progress_entries,
        ${completedSubquery} AS completed_entries
      FROM "public"."users" u
      LEFT JOIN "public"."student_profiles" sp ON sp.user_id = u.id
      WHERE u.role::text = 'STUDENT'
        AND LOWER(u.email) <> 'admin@entrancepro.local'
        AND LOWER(u.email) NOT LIKE '%@entrancepro.%'
        AND LOWER(COALESCE(u.name, '')) NOT LIKE 'dev %'
      ORDER BY u.name ASC NULLS LAST, u.email ASC
    `;

    students = await prisma.$queryRawUnsafe<StuRow[]>(sql);
  } catch (err) {
    loadError = err instanceof Error ? err.message : "Failed to load student records.";
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-border/60 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-0.5 text-xs font-medium text-primary">
            <GraduationCap className="size-3.5" aria-hidden />
            Student Telemetry &amp; Exports
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Student Progress and Parent PDF Reports
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Export a student progress PDF report for sharing with parents.
          </p>
        </div>
        <Badge variant="outline" className="w-fit shrink-0 tabular-nums">
          {students.length} {students.length === 1 ? "student" : "students"}
        </Badge>
      </div>

      {loadError ? (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
          <AlertTriangle className="size-4 shrink-0" />
          <span>{loadError}</span>
        </div>
      ) : null}

      <Card className="border-border/70">
        <CardHeader className="border-b border-border/60 pb-4">
          <CardTitle className="text-base font-semibold tracking-tight">
            Student Roster
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border/60 bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Student</th>
                  <th className="px-4 py-3 font-medium">School / City</th>
                  <th className="px-4 py-3 font-medium">Level &amp; Daily Hrs</th>
                  <th className="px-4 py-3 font-medium">Attempts</th>
                  <th className="px-4 py-3 font-medium">Progress (Completed / Total)</th>
                  <th className="px-4 py-3 font-medium text-right">Parent Share PDF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {students.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      No student accounts found yet.
                    </td>
                  </tr>
                ) : (
                  students.map((s) => {
                    const pct =
                      s.progress_entries > 0
                        ? Math.round((s.completed_entries / s.progress_entries) * 100)
                        : 0;
                    const initials = (s.name || s.email || "S")
                      .split(/\s+/)
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase();

                    return (
                      <tr key={s.id} className="transition-colors hover:bg-muted/30">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                              {initials}
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-foreground">
                                {s.name ?? "Unnamed Student"}
                              </p>
                              <p className="truncate text-xs text-muted-foreground">{s.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-muted-foreground">
                          {[s.school, s.city].filter(Boolean).join(", ") || "—"}
                        </td>
                        <td className="px-4 py-3.5 tabular-nums text-muted-foreground">
                          {s.prep ?? "—"}
                          {s.hrs != null ? ` (${s.hrs}h/d)` : ""}
                        </td>
                        <td className="px-4 py-3.5 tabular-nums font-medium">
                          {s.attempts_count}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="min-w-[120px] space-y-1">
                            <p className="text-xs font-semibold tabular-nums">
                              {s.completed_entries} / {s.progress_entries}{" "}
                              <span className="text-muted-foreground">({pct}%)</span>
                            </p>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                              <div
                                className="h-full rounded-full bg-primary transition-all"
                                style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <ExportPdfButton studentId={s.id} studentName={s.name} />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}