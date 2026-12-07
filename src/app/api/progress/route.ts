import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

const ProgressSchema = z.object({
  topicId: z.string().uuid(),
  status: z.enum(["NOT_STARTED", "STUDYING", "COMPLETED", "NEEDS_REVISION", "MASTERED"]),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = ProgressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid topic progress payload" }, { status: 400 });
  }

  const record = await db.studentProgress.upsert({
    where: { userId_topicId: { userId: user.id, topicId: parsed.data.topicId } },
    update: { status: parsed.data.status },
    create: { userId: user.id, topicId: parsed.data.topicId, status: parsed.data.status },
  });

  return NextResponse.json({ ok: true, progress: record });
}
