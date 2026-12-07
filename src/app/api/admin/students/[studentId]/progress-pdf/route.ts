import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { getCurrentUser } from "@/lib/auth/session";
import { createPrisma } from "@/lib/prisma-client";

export const dynamic = "force-dynamic";

type StuRow = {
  id: string;
  name: string | null;
  email: string;
  school: string | null;
  city: string | null;
  prep: string | null;
  hrs: number | null;
};

type ColRow = {
  table_name: string;
  column_name: string;
};

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ studentId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { studentId } = await context.params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(studentId)) {
    return NextResponse.json({ error: "Invalid student ID format" }, { status: 400 });
  }

  const prisma = createPrisma();
  try {
    const stuSql = `
      SELECT
        u.id::text AS id,
        u.name,
        u.email,
        sp.school,
        sp.city,
        sp.preparation_level::text AS prep,
        sp.study_hours_per_day::float AS hrs
      FROM "public"."users" u
      LEFT JOIN "public"."student_profiles" sp ON sp.user_id = u.id
      WHERE u.id = $1::uuid
        AND u.role::text = 'STUDENT'
      LIMIT 1
    `;
    const sRows = await prisma.$queryRawUnsafe<StuRow[]>(stuSql, studentId);
    const stu = sRows[0];
    if (!stu) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    const cols = await prisma.$queryRawUnsafe<ColRow[]>(
      `SELECT table_name::text AS table_name, column_name::text AS column_name
       FROM information_schema.columns
       WHERE table_schema = 'public'
         AND table_name = ANY($1::text[])`,
      ["student_progress", "student_attempts", "mock_tests", "student_exams", "examinations"]
    );
    const colSet = new Set(cols.map((c) => `${c.table_name}.${c.column_name}`));

    let progressTotal = 0;
    let progressCompleted = 0;
    if (colSet.has("student_progress.user_id")) {
      let doneCondition = "false";
      if (colSet.has("student_progress.completed")) {
        doneCondition = "completed = true";
      } else if (colSet.has("student_progress.is_completed")) {
        doneCondition = "is_completed = true";
      } else if (colSet.has("student_progress.status")) {
        doneCondition = "LOWER(status::text) IN ('completed', 'done')";
      }
      const pRows = await prisma.$queryRawUnsafe<{ total: number; done: number }[]>(
        `SELECT
           COUNT(*)::int AS total,
           COUNT(*) FILTER (WHERE ${doneCondition})::int AS done
         FROM "public"."student_progress"
         WHERE user_id = $1::uuid`,
        studentId
      );
      progressTotal = pRows[0]?.total ?? 0;
      progressCompleted = pRows[0]?.done ?? 0;
    }

    const attemptLines: string[] = [];
    if (colSet.has("student_attempts.user_id")) {
      const hasMockJoin =
        colSet.has("student_attempts.mock_test_id") && colSet.has("mock_tests.id");
      const titleExpr =
        hasMockJoin && colSet.has("mock_tests.title")
          ? "mt.title::text"
          : hasMockJoin && colSet.has("mock_tests.name")
          ? "mt.name::text"
          : "'Mock Test'";
      const scoreExpr = colSet.has("student_attempts.score")
        ? "sa.score::float"
        : "NULL::float";
      const maxExpr = colSet.has("student_attempts.max_score")
        ? "sa.max_score::float"
        : hasMockJoin && colSet.has("mock_tests.max_score")
        ? "mt.max_score::float"
        : hasMockJoin && colSet.has("mock_tests.total_marks")
        ? "mt.total_marks::float"
        : "NULL::float";
      const accExpr = colSet.has("student_attempts.accuracy")
        ? "sa.accuracy::float"
        : "NULL::float";
      const orderExpr = colSet.has("student_attempts.submitted_at")
        ? "sa.submitted_at DESC NULLS LAST"
        : colSet.has("student_attempts.created_at")
        ? "sa.created_at DESC NULLS LAST"
        : "1 DESC";
      const joinClause = hasMockJoin
        ? `LEFT JOIN "public"."mock_tests" mt ON mt.id = sa.mock_test_id`
        : "";

      const aRows = await prisma.$queryRawUnsafe<
        { title: string; score: number | null; max_score: number | null; accuracy: number | null }[]
      >(
        `SELECT
           ${titleExpr} AS title,
           ${scoreExpr} AS score,
           ${maxExpr} AS max_score,
           ${accExpr} AS accuracy
         FROM "public"."student_attempts" sa
         ${joinClause}
         WHERE sa.user_id = $1::uuid
         ORDER BY ${orderExpr}
         LIMIT 8`,
        studentId
      );

      aRows.forEach((a, idx) => {
        const sStr =
          a.score != null && a.max_score != null
            ? `${a.score}/${a.max_score}`
            : a.score != null
            ? `${a.score}`
            : "N/A";
        const aStr = a.accuracy != null ? `${a.accuracy.toFixed(1)}%` : "N/A";
        attemptLines.push(`${idx + 1}. ${a.title} - Score: ${sStr} - Accuracy: ${aStr}`);
      });
    }

    const examLabels: string[] = [];
    if (
      colSet.has("student_exams.user_id") &&
      colSet.has("student_exams.examination_id") &&
      colSet.has("examinations.id")
    ) {
      const codeExpr = colSet.has("examinations.code") ? "e.code::text" : "'EXAM'";
      const nameExpr = colSet.has("examinations.name")
        ? "e.name::text"
        : colSet.has("examinations.title")
        ? "e.title::text"
        : "e.id::text";
      const eRows = await prisma.$queryRawUnsafe<{ code: string; name: string }[]>(
        `SELECT ${codeExpr} AS code, ${nameExpr} AS name
         FROM "public"."student_exams" se
         JOIN "public"."examinations" e ON e.id = se.examination_id
         WHERE se.user_id = $1::uuid
         LIMIT 8`,
        studentId
      );
      for (const ex of eRows) {
        examLabels.push(`${ex.code} (${ex.name})`);
      }
    }

    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595.28, 841.89]);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

    let y = 790;
    const left = 50;

    page.drawText("ENTRANCE PRO - STUDENT PROGRESS REPORT", {
      x: left,
      y,
      size: 16,
      font: fontBold,
      color: rgb(0.1, 0.22, 0.45),
    });
    y -= 20;

    page.drawText(
      `Parent Progress Summary - Generated: ${new Date().toLocaleDateString("en-IN")}`,
      { x: left, y, size: 9.5, font: fontRegular, color: rgb(0.4, 0.4, 0.4) }
    );
    y -= 28;

    page.drawText("Student Details", { x: left, y, size: 12, font: fontBold });
    y -= 16;
    page.drawText(`Name: ${stu.name ?? "N/A"} | Email: ${stu.email}`, {
      x: left,
      y,
      size: 10,
      font: fontRegular,
    });
    y -= 15;
    page.drawText(
      `School: ${stu.school ?? "N/A"} | City: ${stu.city ?? "N/A"} | Level: ${stu.prep ?? "N/A"} | Daily Hrs: ${stu.hrs ?? "N/A"}`,
      { x: left, y, size: 10, font: fontRegular }
    );
    y -= 24;

    page.drawText("Target Examinations", { x: left, y, size: 12, font: fontBold });
    y -= 16;
    page.drawText(
      examLabels.length > 0
        ? examLabels.join(", ").slice(0, 95)
        : "No target exams linked yet.",
      { x: left + 8, y, size: 10, font: fontRegular }
    );
    y -= 24;

    page.drawText("Syllabus & Practice Summary", { x: left, y, size: 12, font: fontBold });
    y -= 16;
    page.drawText(
      `- Progress entries: ${progressTotal} (Completed: ${progressCompleted})`,
      { x: left + 8, y, size: 10, font: fontRegular }
    );
    y -= 15;
    page.drawText(`- Mock test attempts: ${attemptLines.length}`, {
      x: left + 8,
      y,
      size: 10,
      font: fontRegular,
    });
    y -= 16;

    if (attemptLines.length === 0) {
      page.drawText("  No mock test attempts recorded yet.", {
        x: left + 12,
        y,
        size: 9.5,
        font: fontRegular,
      });
    } else {
      for (const line of attemptLines) {
        page.drawText(`  ${line.slice(0, 92)}`, {
          x: left + 12,
          y,
          size: 9.5,
          font: fontRegular,
        });
        y -= 14;
        if (y < 80) break;
      }
    }

    page.drawText("Shared via Entrance Pro Admin Portal - Parent Progress Report", {
      x: left,
      y: 40,
      size: 8.5,
      font: fontRegular,
      color: rgb(0.45, 0.45, 0.45),
    });

    const pdfBytes = await pdfDoc.save();
    const safeName = (stu.name ?? "student").replace(/[^a-z0-9_-]/gi, "_");

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeName}_Progress_Report.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to generate progress PDF";
    console.error("progress-pdf error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}