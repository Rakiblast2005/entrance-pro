import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";

export class ApiError extends Error {
  constructor(public status: number, message: string, public fieldErrors?: Record<string, string[]>) {
    super(message);
  }
}

type Ctx<S extends z.ZodType | undefined, A extends boolean> = {
  req: NextRequest;
  body: S extends z.ZodType ? z.infer<S> : undefined;
  user: A extends true ? NonNullable<Awaited<ReturnType<typeof getCurrentUser>>> : null;
};

/**
 * Wraps a route handler with: same-origin check (CSRF defence), rate limiting, auth, zod body validation
 * and uniform JSON error responses.
 */
export function apiRoute<S extends z.ZodType | undefined = undefined, A extends boolean = false>(
  opts: { schema?: S; auth?: A; limit?: { name: string; max: number; windowMs: number } },
  handler: (ctx: Ctx<S, A>) => Promise<unknown>,
) {
  return async (req: NextRequest): Promise<NextResponse> => {
    try {
      if (req.method !== "GET") {
        const origin = req.headers.get("origin");
        if (origin && new URL(origin).host !== req.headers.get("host")) throw new ApiError(403, "Cross-origin request blocked");
      }
      if (opts.limit) {
        const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
        const r = rateLimit(`${opts.limit.name}:${ip}`, opts.limit.max, opts.limit.windowMs);
        if (!r.ok) {
          return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429, headers: { "Retry-After": String(r.retryAfter) } });
        }
      }
      const user = opts.auth ? await getCurrentUser() : null;
      if (opts.auth && !user) throw new ApiError(401, "Please sign in");

      let body: unknown;
      if (opts.schema) {
        const json = await req.json().catch(() => { throw new ApiError(400, "Invalid JSON body"); });
        const parsed = opts.schema.safeParse(json);
        if (!parsed.success) {
          throw new ApiError(422, "Please check the highlighted fields", z.flattenError(parsed.error as z.ZodError).fieldErrors as Record<string, string[]>);
        }
        body = parsed.data;
      }
      const result = await handler({ req, body, user } as Ctx<S, A>);
      return NextResponse.json(result ?? { ok: true });
    } catch (e) {
      if (e instanceof ApiError) return NextResponse.json({ error: e.message, fieldErrors: e.fieldErrors }, { status: e.status });
      console.error("[api]", e);
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
  };
}
