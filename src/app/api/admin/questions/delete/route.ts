import { checkSameOrigin } from "@/lib/origin";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

export async function POST(req: Request) {
  const originErr = checkSameOrigin(req);
  if (originErr) return originErr;
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const form = await req.formData();
  const id = String(form.get("id") ?? "").trim();
  if (id) {
    await db.question.delete({ where: { id } }).catch(() => null);
  }

  return NextResponse.redirect(new URL("/admin/questions?msg=question_deleted", req.url), 303);
}