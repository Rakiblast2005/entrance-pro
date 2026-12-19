import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { recordStudyActivity } from "@/lib/streak";
const ProgressSchema = z.object({
  topicId: z.string().uuid(),
  status: z.enum(["NOT_STARTED", "STUDYING", "COMPLETED", "NEEDS_REVISION", "MASTERED"]),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
    } catch {
      return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    }
  }
  const body = await req.json().catch(() => null);
  const parsed = ProgressSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid topic progress payload" }, { status: 400 });

  const topic = await db.topic.findUnique({ where: { id: parsed.data.topicId }, select: { id: true } });
  if (!topic) return NextResponse.json({ error: "Topic not found" }, { status: 404 });

  const record = await db.studentProgress.upsert({
    where: { userId_topicId: { userId: user.id, topicId: parsed.data.topicId } },
    update: { status: parsed.data.status },
    create: { userId: user.id, topicId: parsed.data.topicId, status: parsed.data.status },
  });

  // Count today as a study day, unless the student just reset a topic to "not started".
  if (parsed.data.status !== "NOT_STARTED") {
    await recordStudyActivity(user.id);
  }

  return NextResponse.json({ ok: true, progress: record });
}
