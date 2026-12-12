import { checkSameOrigin } from "@/lib/origin";
﻿import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

const StartSchema = z.object({
  mockTestId: z.string().uuid(),
});

export async function POST(req: Request) {
  const originErr = checkSameOrigin(req);
  if (originErr) return originErr;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = StartSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid mockTestId" }, { status: 400 });

  const mock = await db.mockTest.findUnique({
    where: { id: parsed.data.mockTestId },
    include: { questions: { orderBy: { position: "asc" } } },
  });
  if (!mock) return NextResponse.json({ error: "Mock test not found" }, { status: 404 });

  // Resume active non-expired attempt if one exists
  const existing = await db.studentAttempt.findFirst({
    where: {
      userId: user.id,
      mockTestId: mock.id,
      status: "IN_PROGRESS",
      deadlineAt: { gt: new Date() },
    },
  });
  if (existing) {
    return NextResponse.json({ attemptId: existing.id });
  }

  const now = new Date();
  const deadlineAt = new Date(now.getTime() + mock.durationMinutes * 60 * 1000);

  const attempt = await db.studentAttempt.create({
    data: {
      userId: user.id,
      mockTestId: mock.id,
      status: "IN_PROGRESS",
      startedAt: now,
      deadlineAt,
      patternId: mock.patternId,
      answers: {
        create: mock.questions.map((q) => ({
          questionId: q.questionId,
          status: "NOT_VISITED",
        })),
      },
    },
  });

  return NextResponse.json({ attemptId: attempt.id });
}
