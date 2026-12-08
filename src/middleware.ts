import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifyToken } from "@/lib/auth/token";

const PROTECTED = [
  "/dashboard",
  "/explore",
  "/exams",
  "/syllabus",
  "/questions",
  "/mock-tests",
  "/mistakes",
  "/ai-tutor",
  "/admissions",
  "/updates",
  "/compare",
  "/profile",
  "/admin",
];
const GUEST_ONLY = ["/login", "/register"];

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const session = await verifyToken(req.cookies.get(SESSION_COOKIE)?.value);

  if (!session && PROTECTED.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }
  if (session && GUEST_ONLY.includes(pathname)) {
    const next = req.nextUrl.searchParams.get("next");
    const dest = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
    const url = req.nextUrl.clone();
    url.pathname = dest.split("?")[0];
    url.search = dest.includes("?") ? `?${dest.split("?")[1]}` : "";
    return NextResponse.redirect(url);
  }
  if (session?.role !== "ADMIN" && pathname.startsWith("/admin")) {
    const url = req.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"] };