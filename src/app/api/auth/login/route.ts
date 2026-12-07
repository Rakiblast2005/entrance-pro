import { apiRoute, ApiError } from "@/lib/api";
import { createSession } from "@/lib/auth/session";
import { getAuthProvider } from "@/lib/auth/provider";
import { loginSchema } from "@/lib/validation";

export const POST = apiRoute({ schema: loginSchema, limit: { name: "login", max: 10, windowMs: 60_000 } }, async ({ body }) => {
  const user = await getAuthProvider().verifyCredentials(body.email, body.password);
  if (!user) throw new ApiError(401, "Incorrect email or password");
  await createSession(user);
  return { ok: true };
});
