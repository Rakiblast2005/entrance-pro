import crypto from "crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) return NextResponse.redirect(new URL("/login?error=google_not_configured", req.url));
  const state = crypto.randomBytes(24).toString("hex");
  const nextPath = req.nextUrl.searchParams.get("next") || "/dashboard";
  const redirectUri = req.nextUrl.origin + "/api/auth/google/callback";
  const cookieStore = await cookies();
  cookieStore.set("ep_oauth_state", JSON.stringify({ state, nextPath }), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 600 });
  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid email profile");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("prompt", "select_account");
  return NextResponse.redirect(authUrl);
}
