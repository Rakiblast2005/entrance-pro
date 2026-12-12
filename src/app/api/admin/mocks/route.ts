import { checkSameOrigin } from "@/lib/origin";
import { NextResponse } from "next/server";
import { MockCategory } from "@prisma/client";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

export async function POST(req: Request) {
  const originErr = checkSameOrigin(req);
  if (originErr) return originErr;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const form = await req.formData();
  const title = String(form.get("title") ?? "").trim();
  const examinationId = String(form.get("examinationId") ?? "").trim();
  const rawCat = String(form.get("category") ?? "FULL_LENGTH");
  const durationMinutes = Math.max(5, Number(form.get("durationMinutes") ?? 60) || 60);
  const totalMarks = Math.max(1, Number(form.get("totalMarks") ?? 100) || 100);
  const sectionName = String(form.get("sectionName") ?? "Section A").trim() || "Section A";
  const selectedQuestionIds = form
    .getAll("questionIds")
    .map((v) => String(v).trim())
    .filter(Boolean);

  if (!title || !examinationId) {
    return NextResponse.redirect(new URL("/admin/mocks?err=missing_fields", req.url), 303);
  }

  const category = Object.values(MockCategory).includes(rawCat as MockCategory)
    ? (rawCat as MockCategory)
    : MockCategory.FULL_LENGTH;

  await db.mockTest.create({
    data: {
      examinationId,
      createdById: user.id,
      title,
      category,
      durationMinutes,
      totalMarks,
      isSample: false,
      questions:
        selectedQuestionIds.length > 0
          ? {
              create: selectedQuestionIds.map((questionId, idx) => ({
                questionId,
                position: idx + 1,
                sectionName,
              })),
            }
          : undefined,
    },
  });

  return NextResponse.redirect(new URL("/admin/mocks?created=1", req.url), 303);
}