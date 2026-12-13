import crypto from "node:crypto";

const TTL_MS = 24 * 60 * 60 * 1000;

function signingSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    process.env.SESSION_SECRET ||
    process.env.SMTP_PASS ||
    "dev-only-entrance-pro-email-verify-secret"
  );
}

export function createEmailVerificationToken(email: string, nowMs = Date.now()): string {
  const normalizedEmail = email.trim().toLowerCase();
  const exp = nowMs + TTL_MS;
  const payload = Buffer.from(JSON.stringify({ e: normalizedEmail, exp }), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", signingSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyEmailVerificationToken(
  token: string,
  nowMs = Date.now()
): { valid: true; email: string; expiresAt: number } | { valid: false; reason: string } {
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { valid: false, reason: "Malformed verification token." };
  }

  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", signingSecret()).update(payload).digest("base64url");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { valid: false, reason: "Invalid verification token signature." };
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      e?: unknown;
      exp?: unknown;
    };
    if (typeof parsed.e !== "string" || typeof parsed.exp !== "number") {
      return { valid: false, reason: "Invalid token payload." };
    }
    if (nowMs > parsed.exp) {
      return { valid: false, reason: "Verification token has expired." };
    }
    return { valid: true, email: parsed.e, expiresAt: parsed.exp };
  } catch {
    return { valid: false, reason: "Could not decode verification token." };
  }
}