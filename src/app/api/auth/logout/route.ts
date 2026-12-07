import { apiRoute } from "@/lib/api";
import { clearSession } from "@/lib/auth/session";

export const POST = apiRoute({}, async () => {
  await clearSession();
  return { ok: true };
});
