import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { createPrisma } from "@/lib/prisma-client";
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

  const prisma = createPrisma();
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
  } finally {
    await prisma.$disconnect();
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Student Progress and Parent PDF Reports</h1>
        <p className="text-sm text-muted-foreground">
          Export a student progress PDF report for sharing with parents.
        </p>
      </div>

      {loadError ? (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {loadError}
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/40">
            <tr>
              <th className="px-4 py-3 font-medium">Student</th>
              <th className="px-4 py-3 font-medium">School / City</th>
              <th className="px-4 py-3 font-medium">Level &amp; Daily Hrs</th>
              <th className="px-4 py-3 font-medium">Attempts</th>
              <th className="px-4 py-3 font-medium">Progress (Completed / Total)</th>
              <th className="px-4 py-3 font-medium text-right">Parent Share PDF</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {students.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">
                  No student accounts found yet.
                </td>
              </tr>
            ) : (
              students.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-medium">
                    {s.name ?? "Unnamed Student"}
                    <div className="text-xs text-muted-foreground">{s.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    {[s.school, s.city].filter(Boolean).join(", ") || "-"}
                  </td>
                  <td className="px-4 py-3">
                    {s.prep ?? "-"}
                    {s.hrs != null ? ` (${s.hrs}h/d)` : ""}
                  </td>
                  <td className="px-4 py-3">{s.attempts_count}</td>
                  <td className="px-4 py-3">
                    {s.completed_entries} / {s.progress_entries}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <ExportPdfButton studentId={s.id} studentName={s.name} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}