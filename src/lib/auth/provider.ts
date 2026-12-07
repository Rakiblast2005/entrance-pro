/**
 * Auth is behind an interface so the development (local email+password) implementation can be swapped for
 * Supabase Auth / Google without touching pages or API routes. See README → "Connecting Supabase".
 */
import { localAuthProvider } from "./local-provider";

export type AuthUser = { id: string; email: string; name: string; role: "STUDENT" | "REVIEWER" | "ADMIN" };

export interface AuthProvider {
  readonly name: string;
  register(input: { name: string; email: string; password: string }): Promise<AuthUser>;
  verifyCredentials(email: string, password: string): Promise<AuthUser | null>;
  /** Returns a link only in development console-email mode. */
  requestPasswordReset(email: string): Promise<{ devLink?: string }>;
  resetPassword(token: string, newPassword: string): Promise<boolean>;
}

export class EmailTakenError extends Error {}

export function getAuthProvider(): AuthProvider {
  switch (process.env.AUTH_PROVIDER ?? "local") {
    case "local":
      return localAuthProvider;
    case "supabase":
      // Implement lib/auth/supabase-provider.ts (see README) and return it here.
      throw new Error("AUTH_PROVIDER=supabase is not implemented yet – follow README → Connecting Supabase.");
    default:
      throw new Error(`Unknown AUTH_PROVIDER "${process.env.AUTH_PROVIDER}"`);
  }
}
