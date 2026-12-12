import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth/session";
import { sendGoogleAuthEmail } from "@/lib/mailer";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const cookieStore = await cookies();
  const rawStateCookie = cookieStore.get("ep_oauth_state")?.value;
  cookieStore.delete("ep_oauth_state");
  if (!code || !state || !rawStateCookie) return NextResponse.redirect(new URL("/login?error=oauth_state_invalid", req.url));
  let parsed: { state: string; nextPath: string };
  try { parsed = JSON.parse(rawStateCookie); } catch { return NextResponse.redirect(new URL("/login?error=oauth_state_invalid", req.url)); }
  if (parsed.state !== state) return NextResponse.redirect(new URL("/login?error=oauth_state_mismatch", req.url));
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return NextResponse.redirect(new URL("/login?error=google_not_configured", req.url));
  const redirectUri = req.nextUrl.origin + "/api/auth/google/callback";
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: "authorization_code" }) });
  if (!tokenRes.ok) return NextResponse.redirect(new URL("/login?error=google_token_failed", req.url));
  const tokens = (await tokenRes.json()) as { access_token?: string };
  if (!tokens.access_token) return NextResponse.redirect(new URL("/login?error=google_no_token", req.url));
  const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", { headers: { Authorization: 'Bearer ' + tokens.access_token } });
  if (!profileRes.ok) return NextResponse.redirect(new URL("/login?error=google_profile_failed", req.url));
  const profile = (await profileRes.json()) as { sub: string; email?: string; email_verified?: boolean; name?: string };
  if (!profile.email || !profile.email_verified) return NextResponse.redirect(new URL("/login?error=google_unverified_email", req.url));
  const normalizedEmail = profile.email.toLowerCase().trim();
  let user = await db.user.findUnique({ where: { email: normalizedEmail } });
  let isNewUser = false;
  if (!user) {
    isNewUser = true;
    user = await db.user.create({ data: { email: normalizedEmail, name: profile.name?.trim() || normalizedEmail.split("@")[0], authProvider: "google", externalId: profile.sub, role: "STUDENT", profile: { create: {} } } });
  } else {
    if (!user.isActive) return NextResponse.redirect(new URL("/login?error=account_disabled", req.url));
    if (!user.externalId || user.authProvider === "local") {
      user = await db.user.update({ where: { id: user.id }, data: { externalId: user.externalId ?? profile.sub, authProvider: user.passwordHash ? user.authProvider : "google" } });
    }
  }
  await createSession({ id: user.id, role: user.role });
  try { await sendGoogleAuthEmail({ to: user.email, name: user.name, isNewUser, appOrigin: req.nextUrl.origin }); } catch (err) { console.error("[mailer] Failed to send Google auth email:", err); }
  const safeNext = parsed.nextPath.startsWith("/") ? parsed.nextPath : "/dashboard";
  return NextResponse.redirect(new URL(safeNext, req.url));
}
