import { apiRoute } from "@/lib/api";
import { getAuthProvider } from "@/lib/auth/provider";
import { forgotSchema } from "@/lib/validation";

export const POST = apiRoute({ schema: forgotSchema, limit: { name: "forgot", max: 5, windowMs: 60_000 } }, async ({ body }) => {
  const { devLink } = await getAuthProvider().requestPasswordReset(body.email);
  return { ok: true, ...(process.env.NODE_ENV !== "production" && devLink ? { devLink } : {}) };
});