import { z } from "zod";
import { apiRoute, ApiError } from "@/lib/api";
import { db } from "@/lib/db";

/** Toggle a bookmark on an examination for the signed-in user. */
export const POST = apiRoute({ schema: z.object({ examinationId: z.string().uuid() }), auth: true }, async ({ body, user }) => {
  const exam = await db.examination.findFirst({ where: { id: body.examinationId, isActive: true, lifecycle: { not: "ARCHIVED" } }, select: { id: true } });
  if (!exam) throw new ApiError(404, "Examination not found");
  const key = { userId_examinationId: { userId: user.id, examinationId: exam.id } };
  const existing = await db.bookmarkedExam.findUnique({ where: key });
  if (existing) { await db.bookmarkedExam.delete({ where: key }); return { bookmarked: false }; }
  await db.bookmarkedExam.create({ data: { userId: user.id, examinationId: exam.id } });
  return { bookmarked: true };
});
