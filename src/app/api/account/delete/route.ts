import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";

export async function POST(req: NextRequest) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (body?.confirm !== "DELETE") {
    return NextResponse.json(
      { error: 'Confirmation required. Send { "confirm": "DELETE" }.' },
      { status: 400 }
    );
  }

  await db.$transaction([
    db.auditLog.updateMany({ where: { actorId: user.id }, data: { actorId: null } }),
    db.mockTest.updateMany({ where: { createdById: user.id }, data: { createdById: null } }),
    db.user.delete({ where: { id: user.id } }),
  ]);

  const res = NextResponse.json({ deleted: true });
  res.cookies.set("session", "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}