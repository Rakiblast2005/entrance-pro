import { checkSameOrigin } from "@/lib/origin";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createHash } from "crypto";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

const QuestionItemSchema = z.object({
  examinationId: z.string().uuid().optional(),
  examCode: z.string().min(1).optional(),
  subjectSlug: z.string().min(2).default("physics"),
  statement: z.string().min(5),
  optionA: z.string().min(1),
  optionB: z.string().min(1),
  optionC: z.string().min(1),
  optionD: z.string().min(1),
  correctAnswer: z.enum(["A", "B", "C", "D"]),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).default("MEDIUM"),
  marks: z.coerce.number().min(0.5).max(50).default(4),
  negativeMarks: z.coerce.number().min(0).max(25).default(1),
  explanation: z.string().optional(),
  year: z.coerce.number().int().min(1950).max(2100).optional(),
});

async function resolveExamId(item: z.infer<typeof QuestionItemSchema>, examMap: Map<string, string>) {
  if (item.examinationId) return item.examinationId;
  if (item.examCode) {
    const found = examMap.get(item.examCode.trim().toUpperCase());
    if (found) return found;
  }
  return null;
}

export async function POST(req: Request) {
  const originErr = checkSameOrigin(req);
  if (originErr) return originErr;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const contentType = req.headers.get("content-type") ?? "";
  let rawBody: unknown = null;
  let isFormPost = false;

  if (contentType.includes("application/json")) {
    rawBody = await req.json().catch(() => null);
  } else {
    isFormPost = true;
    const fd = await req.formData().catch(() => null);
    if (fd) {
      const bulkJson = fd.get("bulkJson");
      if (typeof bulkJson === "string" && bulkJson.trim().length > 0) {
        try {
          rawBody = JSON.parse(bulkJson);
        } catch {
          return NextResponse.redirect(new URL("/admin/questions?err=invalid_json", req.url), 303);
        }
      } else {
        rawBody = Object.fromEntries(fd.entries());
      }
    }
  }

  const bulkItems = Array.isArray(rawBody)
    ? rawBody
    : rawBody && typeof rawBody === "object" && Array.isArray((rawBody as { questions?: unknown }).questions)
    ? (rawBody as { questions: unknown[] }).questions
    : null;

  const exams = await db.examination.findMany({ select: { id: true, code: true } });
  const examMap = new Map<string, string>(exams.map((e) => [e.code.toUpperCase(), e.id]));
  const subjects = await db.subject.findMany({ select: { id: true, slug: true } });
  const subjectMap = new Map<string, string>(subjects.map((s) => [s.slug.toLowerCase(), s.id]));

  if (bulkItems) {
    let imported = 0;
    let skipped = 0;

    for (const entry of bulkItems.slice(0, 100)) {
      const parsed = QuestionItemSchema.safeParse(entry);
      if (!parsed.success) {
        skipped++;
        continue;
      }
      const examId = await resolveExamId(parsed.data, examMap);
      const subjectId = subjectMap.get(parsed.data.subjectSlug.trim().toLowerCase());
      if (!examId || !subjectId) {
        skipped++;
        continue;
      }

      const contentHash = createHash("sha256")
        .update(`${examId}::${parsed.data.statement.trim().toLowerCase()}`)
        .digest("hex");

      const existing = await db.question.findUnique({ where: { contentHash }, select: { id: true } });
      if (existing) {
        skipped++;
        continue;
      }

      await db.question.create({
        data: {
          examinationId: examId,
          subjectId,
          statement: parsed.data.statement.trim(),
          type: "MCQ",
          difficulty: parsed.data.difficulty,
          correctAnswer: parsed.data.correctAnswer,
          explanation: parsed.data.explanation?.trim() || null,
          source: parsed.data.year ? "PREVIOUS_YEAR" : "MANUAL",
          year: parsed.data.year || null,
          marks: parsed.data.marks,
          negativeMarks: parsed.data.negativeMarks,
          reviewStatus: "APPROVED",
          contentHash,
          isSample: false,
          options: {
            create: [
              { label: "A", text: parsed.data.optionA, position: 1 },
              { label: "B", text: parsed.data.optionB, position: 2 },
              { label: "C", text: parsed.data.optionC, position: 3 },
              { label: "D", text: parsed.data.optionD, position: 4 },
            ],
          },
        },
      });
      imported++;
    }

    if (isFormPost) {
      return NextResponse.redirect(
        new URL(`/admin/questions?imported=${imported}&skipped=${skipped}`, req.url),
        303
      );
    }
    return NextResponse.json({ ok: true, imported, skipped });
  }

  const parsed = QuestionItemSchema.safeParse(rawBody);
  if (!parsed.success) {
    if (isFormPost) return NextResponse.redirect(new URL("/admin/questions?err=invalid_fields", req.url), 303);
    return NextResponse.json({ error: "Invalid question fields" }, { status: 400 });
  }

  const examId = await resolveExamId(parsed.data, examMap);
  const subjectId = examId ? subjectMap.get(parsed.data.subjectSlug.trim().toLowerCase()) : null;
  if (!examId || !subjectId) {
    if (isFormPost) return NextResponse.redirect(new URL("/admin/questions?err=not_found", req.url), 303);
    return NextResponse.json({ error: "Exam or subject not found" }, { status: 404 });
  }

  const contentHash = createHash("sha256")
    .update(`${examId}::${parsed.data.statement.trim().toLowerCase()}`)
    .digest("hex");

  const question = await db.question.upsert({
    where: { contentHash },
    update: {
      correctAnswer: parsed.data.correctAnswer,
      explanation: parsed.data.explanation,
      marks: parsed.data.marks,
      negativeMarks: parsed.data.negativeMarks,
    },
    create: {
      examinationId: examId,
      subjectId,
      statement: parsed.data.statement,
      type: "MCQ",
      difficulty: parsed.data.difficulty,
      correctAnswer: parsed.data.correctAnswer,
      explanation: parsed.data.explanation,
      source: parsed.data.year ? "PREVIOUS_YEAR" : "MANUAL",
      year: parsed.data.year || null,
      marks: parsed.data.marks,
      negativeMarks: parsed.data.negativeMarks,
      reviewStatus: "APPROVED",
      contentHash,
      isSample: false,
      options: {
        create: [
          { label: "A", text: parsed.data.optionA, position: 1 },
          { label: "B", text: parsed.data.optionB, position: 2 },
          { label: "C", text: parsed.data.optionC, position: 3 },
          { label: "D", text: parsed.data.optionD, position: 4 },
        ],
      },
    },
  });

  if (isFormPost) {
    return NextResponse.redirect(new URL("/admin/questions?saved=1", req.url), 303);
  }
  return NextResponse.json({ ok: true, id: question.id });
}