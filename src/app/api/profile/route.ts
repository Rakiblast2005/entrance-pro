import { apiRoute } from "@/lib/api";
import { db } from "@/lib/db";
import { profileSchema } from "@/lib/validation";

export const GET = apiRoute({ auth: true }, async ({ user }) => {
  const profile = await db.studentProfile.findUnique({ where: { userId: user.id } });
  return { name: user.name, email: user.email, profile };
});

export const PUT = apiRoute({ schema: profileSchema, auth: true }, async ({ body, user }) => {
  const { name, ...rest } = body;
  const data = { ...rest, school: rest.school || null, city: rest.city || null };
  await db.$transaction([
    db.user.update({ where: { id: user.id }, data: { name } }),
    db.studentProfile.upsert({ where: { userId: user.id }, update: data, create: { userId: user.id, ...data } }),
  ]);
  return { ok: true };
});
