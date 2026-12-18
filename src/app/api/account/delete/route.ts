import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checkSameOrigin } from "@/lib/origin";
import { clearSession, getCurrentUser } from "@/lib/auth/session";

export async function POST(req: NextRequest) {
  const originErr = checkSameOrigin(req);
  if (originErr) return originErr;

  const user = await getCurrentUser();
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

  await clearSession();
  return NextResponse.json({ deleted: true });
}