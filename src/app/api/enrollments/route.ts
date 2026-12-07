import { z } from "zod";
import { apiRoute, ApiError } from "@/lib/api";
import { db } from "@/lib/db";
import { enrollSchema } from "@/lib/validation";

/** Enrol in (or update settings for) an examination. Dates here are the student's OWN target, not official dates. */
export const POST = apiRoute({ schema: enrollSchema, auth: true }, async ({ body, user }) => {
  const exam = await db.examination.findFirst({ where: { id: body.examinationId, isActive: true } });
  if (!exam) throw new ApiError(404, "Examination not found");
  if (exam.lifecycle === "ARCHIVED" || exam.lifecycle === "DISCONTINUED") {
    throw new ApiError(409, `This examination is ${exam.lifecycle.toLowerCase()} and cannot be added.`);
  }
  if (exam.streamOptions.length > 0 && !body.stream) {
    throw new ApiError(422, "Choose a stream", { stream: [`Select one of: ${exam.streamOptions.join(", ")}`] });
  }
  if (body.stream && !exam.streamOptions.includes(body.stream)) {
    throw new ApiError(422, "This examination does not offer that stream", { stream: ["Invalid stream for this exam"] });
  }

  const existingCount = await db.studentExam.count({ where: { userId: user.id, archivedAt: null } });
  const data = {
    stream: exam.streamOptions.length ? body.stream ?? null : null,
    targetExamDate: body.targetExamDate ? new Date(`${body.targetExamDate}T00:00:00.000Z`) : null,
    targetScore: body.targetScore ?? null,
  };
  const makePrimary = body.isPrimary === true || existingCount === 0;

  await db.$transaction(async (tx) => {
    if (makePrimary) await tx.studentExam.updateMany({ where: { userId: user.id, archivedAt: null }, data: { isPrimary: false } });
    await tx.studentExam.upsert({
      where: { userId_examinationId: { userId: user.id, examinationId: exam.id } },
      update: { ...data, ...(makePrimary ? { isPrimary: true } : {}) },
      create: { userId: user.id, examinationId: exam.id, ...data, isPrimary: makePrimary },
    });
  });
  return { ok: true };
});

export const DELETE = apiRoute({ schema: z.object({ examinationId: z.string().uuid() }), auth: true }, async ({ body, user }) => {
  await db.studentExam.deleteMany({ where: { userId: user.id, examinationId: body.examinationId } });
  const remaining = await db.studentExam.findMany({ where: { userId: user.id, archivedAt: null }, orderBy: { createdAt: "asc" } });
  if (remaining.length && !remaining.some((r) => r.isPrimary)) {
    await db.studentExam.update({ where: { id: remaining[0].id }, data: { isPrimary: true } });
  }
  return { ok: true };
});
