import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyEmailVerificationToken } from "@/lib/auth/email-verification";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token")?.trim() ?? "";
  if (!token) {
    return NextResponse.json({ error: "Verification token is required." }, { status: 400 });
  }

  const result = verifyEmailVerificationToken(token);
  if (!result.valid) {
    return NextResponse.json({ error: result.reason }, { status: 400 });
  }

  const user = await db.user.findUnique({
    where: { email: result.email },
    select: { id: true, email: true, isActive: true },
  });

  if (!user) {
    return NextResponse.json({ error: "Account not found for verification token." }, { status: 404 });
  }

  if (!user.isActive) {
    await db.user.update({
      where: { id: user.id },
      data: { isActive: true },
    });
  }

  return NextResponse.json({
    verified: true,
    email: user.email,
    expiresAt: new Date(result.expiresAt).toISOString(),
  });
}