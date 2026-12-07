import { apiRoute, ApiError } from "@/lib/api";
import { createSession } from "@/lib/auth/session";
import { EmailTakenError, getAuthProvider } from "@/lib/auth/provider";
import { registerSchema } from "@/lib/validation";

export const POST = apiRoute({ schema: registerSchema, limit: { name: "register", max: 8, windowMs: 60_000 } }, async ({ body }) => {
  try {
    const user = await getAuthProvider().register(body);
    await createSession(user);
    return { ok: true };
  } catch (e) {
    if (e instanceof EmailTakenError) throw new ApiError(409, "That email is already registered", { email: ["An account with this email already exists"] });
    throw e;
  }
});
