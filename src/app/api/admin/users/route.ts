import { checkSameOrigin } from "@/lib/origin";
import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

export async function POST(req: Request) {
  const originErr = checkSameOrigin(req);
  if (originErr) return originErr;
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const form = await req.formData();
  const targetUserId = String(form.get("userId") ?? "").trim();
  const rawRole = String(form.get("role") ?? "STUDENT");

  if (!targetUserId || !Object.values(Role).includes(rawRole as Role)) {
    return NextResponse.redirect(new URL("/admin/users?err=invalid_role", req.url), 303);
  }

  if (targetUserId === currentUser.id && rawRole !== "ADMIN") {
    return NextResponse.redirect(new URL("/admin/users?err=cannot_demote_self", req.url), 303);
  }

  const newRole = rawRole as Role;
  await db.user.update({
    where: { id: targetUserId },
    data: { role: newRole },
  });

  if (newRole === "ADMIN") {
    await db.adminUser.upsert({
      where: { userId: targetUserId },
      update: {},
      create: { userId: targetUserId },
    });
  } else {
    await db.adminUser.deleteMany({
      where: { userId: targetUserId },
    });
  }

  return NextResponse.redirect(new URL("/admin/users?msg=role_updated", req.url), 303);
}