import { apiRoute, ApiError } from "@/lib/api";
import { getAuthProvider } from "@/lib/auth/provider";
import { resetSchema } from "@/lib/validation";

export const POST = apiRoute({ schema: resetSchema, limit: { name: "reset", max: 10, windowMs: 60_000 } }, async ({ body }) => {
  const ok = await getAuthProvider().resetPassword(body.token, body.password);
  if (!ok) throw new ApiError(400, "This reset link is invalid or has expired. Request a new one.");
  return { ok: true };
});
