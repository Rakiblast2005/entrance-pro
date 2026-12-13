import { sendPasswordResetEmail } from "@/lib/mailer";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { db } from "@/lib/db";
import { EmailTakenError, type AuthProvider, type AuthUser } from "./provider";

const ROUNDS = 12;
// Pre-computed hash used to keep login timing similar when the email does not exist.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", ROUNDS);
const RESET_TTL_MS = 30 * 60 * 1000;

const sha256 = (s: string) => crypto.createHash("sha256").update(s).digest("hex");
const toAuthUser = (u: { id: string; email: string; name: string; role: AuthUser["role"] }): AuthUser => ({
  id: u.id, email: u.email, name: u.name, role: u.role,
});

export const localAuthProvider: AuthProvider = {
  name: "local",

  async register({ name, email, password }) {
    const normalized = email.trim().toLowerCase();
    if (await db.user.findUnique({ where: { email: normalized } })) throw new EmailTakenError();
    const user = await db.user.create({
      data: {
        name: name.trim(),
        email: normalized,
        passwordHash: await bcrypt.hash(password, ROUNDS),
        profile: { create: {} },
      },
    });
    return toAuthUser(user);
  },

  async verifyCredentials(email, password) {
    const user = await db.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !user.passwordHash || !ok || !user.isActive) return null;
    return toAuthUser(user);
  },

  async requestPasswordReset(email) {
    const user = await db.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (!user || !user.isActive) return {}; // never reveal whether the account exists
    const token = crypto.randomBytes(32).toString("base64url");
    await db.passwordResetToken.create({
      data: { userId: user.id, tokenHash: sha256(token), expiresAt: new Date(Date.now() + RESET_TTL_MS) },
    });
    const link = `${process.env.APP_URL ?? "http://localhost:3000"}/reset-password?token=${token}`;
    if (process.env.DEV_EMAIL_MODE === "console" && process.env.NODE_ENV !== "production") {
      console.log(`[dev-email] Password reset link for ${user.email}: ${link}`);
      return { devLink: link };
    }
    try {
      await sendPasswordResetEmail({ to: user.email, name: user.name, resetLink: link });
    } catch (err) {
      console.error("[mailer] Failed to send password reset email:", err);
    }
    return {};
  },

  async resetPassword(token, newPassword) {
    const row = await db.passwordResetToken.findUnique({ where: { tokenHash: sha256(token) } });
    if (!row || row.usedAt || row.expiresAt < new Date()) return false;
    await db.$transaction([
      db.user.update({ where: { id: row.userId }, data: { passwordHash: await bcrypt.hash(newPassword, ROUNDS) } }),
      db.passwordResetToken.update({ where: { id: row.id }, data: { usedAt: new Date() } }),
      db.passwordResetToken.updateMany({ where: { userId: row.userId, usedAt: null }, data: { usedAt: new Date() } }),
    ]);
    return true;
  },
};
