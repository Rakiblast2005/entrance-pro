import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { checkSameOrigin } from "@/lib/origin";
import { getCurrentUser } from "@/lib/auth/session";
import { SESSION_COOKIE } from "@/lib/auth/token";
import { ADMIN_MFA_COOKIE } from "@/lib/auth/admin-mfa";

export async function POST(req: Request) {
  const originErr = checkSameOrigin(req);
  if (originErr) return originErr;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const jar = await cookies();
  const opts = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 };
  jar.set(SESSION_COOKIE, "", opts);
  jar.set(ADMIN_MFA_COOKIE, "", opts);
  return NextResponse.json({ revoked: true, redirectTo: "/login" });
}