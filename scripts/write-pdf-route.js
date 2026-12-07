const fs=require("fs"),p=require("path");
const f=p.join("src","app","api","admin","students","[studentId]","progress-pdf","route.ts");
fs.mkdirSync(p.dirname(f),{recursive:true});
const c=`import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { getCurrentUser } from "@/lib/auth/session";
import { createPrisma } from "@/lib/prisma-client";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, context: { params: Promise<{ studentId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { studentId } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(studentId)) {
    return NextResponse.json({ error: "Invalid student ID" }, { status: 400 });
  }

  const prisma = createPrisma();
  try {
    const students = await prisma.$queryRawUnsafe<Array<{ id: string; name: string | null; email: string; target_year: number | null; board: string | null; school_name: string | null }>>(
      "SELECT u.id::text AS id, u.name, u.email, sp.target_year, sp.board, sp.school_name FROM "public"."users" u LEFT JOIN "public"."student_profiles" sp ON sp.user_id = u.id WHERE u.id = $1::uuid LIMIT 1",
      studentId
    );
    const student = students[0];
    if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });

    const exams = await prisma.$queryRawUnsafe<Array<{ code: string; name: string }>>(
      "SELECT e.code, e.name FROM "public"."student_exams" se JOIN "public"."examinations" e ON e.id = se.examination_id WHERE se.user_id = $1::uuid ORDER BY e.code ASC",
      studentId
    );

    const attempts = await prisma.$queryRawUnsafe<Array<{ title: string | null; score: number | null; max_score: number | null; accuracy: number | null; submitted_at: Date | null }>>(
      "SELECT mt.title, sa.score::float AS score, sa.max_score::float AS max_score, sa.accuracy::float AS accuracy, sa.submitted_at FROM "public"."student_attempts" sa LEFT JOIN "public"."mock_tests" mt ON mt.id = sa.mock_test_id WHERE sa.user_id = $1::uuid ORDER BY sa.submitted_at DESC NULLS LAST LIMIT 10",
      studentId
    );

    const progress = await prisma.$queryRawUnsafe<Array<{ subject_name: string; completed_chapters: number; total_chapters: number }>>(
      "SELECT s.name AS subject_name, COUNT(CASE WHEN sp.completed = true THEN 1 END)::int AS completed_chapters, COUNT(c.id)::int AS total_chapters FROM "public"."subjects" s LEFT JOIN "public"."syllabi" sy ON sy.subject_id = s.id LEFT JOIN "public"."units" un ON un.syllabus_id = sy.id LEFT JOIN "public"."chapters" c ON c.unit_id = un.id LEFT JOIN "public"."student_progress" sp ON sp.chapter_id = c.id AND sp.user_id = $1::uuid GROUP BY s.name ORDER BY s.name ASC",
      studentId
    );
`;fs.writeFileSync(f,c);console.log("A ok");