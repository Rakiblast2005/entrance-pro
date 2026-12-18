import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_MFA_COOKIE = "ep_admin_mfa";
const CHALLENGE_TTL_MS = 10 * 60 * 1000;
const STEP_UP_TTL_MS = 12 * 60 * 60 * 1000;

function mfaSecret(): string {
  const secret = process.env.AUTH_SECRET || process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET must be set to a random string of at least 32 characters for admin MFA.");
    }
    return "dev-only-entrance-pro-admin-mfa-secret";
  }
  return crypto.createHmac("sha256", secret).update("entrance-pro:admin-mfa:v1").digest("hex");
}

export function generateOtpCode(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function createOtpChallengeToken(params: {
  userId: string;
  code: string;
  nowMs?: number;
}): string {
  const now = params.nowMs ?? Date.now();
  const exp = now + CHALLENGE_TTL_MS;
  const codeHash = crypto
    .createHmac("sha256", mfaSecret())
    .update(`${params.userId}:${params.code}:${exp}`)
    .digest("hex");
  const payload = Buffer.from(
    JSON.stringify({ uid: params.userId, exp, h: codeHash }),
    "utf8"
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", mfaSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyOtpChallengeToken(params: {
  token: string;
  userId: string;
  code: string;
  nowMs?: number;
}): { ok: boolean; reason?: string } {
  const now = params.nowMs ?? Date.now();
  const parts = params.token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { ok: false, reason: "Invalid MFA challenge format." };
  }
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", mfaSecret()).update(payload).digest("base64url");
  if (
    Buffer.from(sig).length !== Buffer.from(expectedSig).length ||
    !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))
  ) {
    return { ok: false, reason: "Invalid MFA challenge signature." };
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      uid?: unknown;
      exp?: unknown;
      h?: unknown;
    };
    if (
      parsed.uid !== params.userId ||
      typeof parsed.exp !== "number" ||
      typeof parsed.h !== "string"
    ) {
      return { ok: false, reason: "MFA challenge payload mismatch." };
    }
    if (now > parsed.exp) {
      return { ok: false, reason: "MFA code has expired. Request a new code." };
    }
    const actualHash = crypto
      .createHmac("sha256", mfaSecret())
      .update(`${params.userId}:${params.code.trim()}:${parsed.exp}`)
      .digest("hex");
    if (
      Buffer.from(parsed.h).length !== Buffer.from(actualHash).length ||
      !crypto.timingSafeEqual(Buffer.from(parsed.h), Buffer.from(actualHash))
    ) {
      return { ok: false, reason: "Incorrect verification code." };
    }
    return { ok: true };
  } catch {
    return { ok: false, reason: "Could not parse MFA challenge." };
  }
}

export function createAdminStepUpToken(userId: string, nowMs = Date.now()): string {
  const exp = nowMs + STEP_UP_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp }), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", mfaSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export async function hasValidAdminStepUp(userId: string, nowMs = Date.now()): Promise<boolean> {
  const token = (await cookies()).get(ADMIN_MFA_COOKIE)?.value;
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", mfaSecret()).update(payload).digest("base64url");
  if (
    Buffer.from(sig).length !== Buffer.from(expectedSig).length ||
    !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))
  ) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      uid?: unknown;
      exp?: unknown;
    };
    return parsed.uid === userId && typeof parsed.exp === "number" && nowMs <= parsed.exp;
  } catch {
    return false;
  }
}