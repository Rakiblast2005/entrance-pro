import { apiRoute } from "@/lib/api";
import { db } from "@/lib/db";

/** Dismiss the "your placeholder exam was archived" notice. The archived rows themselves are kept. */
export const POST = apiRoute({ auth: true }, async ({ user }) => {
  await db.studentExam.updateMany({ where: { userId: user.id, archivedAt: { not: null }, noticeAckAt: null }, data: { noticeAckAt: new Date() } });
  return { ok: true };
});
