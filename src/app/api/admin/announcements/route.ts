import { checkSameOrigin } from "@/lib/origin";
import { NextResponse } from "next/server";
import { AnnouncementCategory } from "@prisma/client";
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
  const action = String(form.get("action") ?? "create");

  if (action === "delete") {
    const id = String(form.get("id") ?? "");
    if (id) {
      await db.announcement.delete({ where: { id } }).catch(() => null);
    }
    return NextResponse.redirect(new URL("/admin/announcements?msg=announcement_deleted", req.url), 303);
  }

  const title = String(form.get("title") ?? "").trim();
  const body = String(form.get("body") ?? "").trim();
  const examinationId = String(form.get("examinationId") ?? "").trim() || null;
  const rawSourceUrl = String(form.get("sourceUrl") ?? "").trim();
  let sourceUrl: string | null = null;
  if (rawSourceUrl) {
    try {
      const parsedUrl = new URL(rawSourceUrl);
      if (parsedUrl.protocol === "https:" || parsedUrl.protocol === "http:") {
        sourceUrl = parsedUrl.toString();
      }
    } catch {
      return NextResponse.redirect(new URL("/admin/announcements?err=invalid_url", req.url), 303);
    }
  }
  const rawCat = String(form.get("category") ?? "PATTERN_CHANGE");
  const category = Object.values(AnnouncementCategory).includes(rawCat as AnnouncementCategory)
    ? (rawCat as AnnouncementCategory)
    : AnnouncementCategory.PATTERN_CHANGE;

  if (!title) {
    return NextResponse.redirect(new URL("/admin/announcements?err=missing_title", req.url), 303);
  }

  await db.announcement.create({
    data: {
      title,
      body: body || null,
      examinationId,
      category,
      sourceUrl,
      status: "VERIFIED",
      isSample: false,
      publishedAt: new Date(),
      lastCheckedAt: new Date(),
      verifiedById: user.id,
    },
  });

  return NextResponse.redirect(new URL("/admin/announcements?msg=announcement_published", req.url), 303);
}