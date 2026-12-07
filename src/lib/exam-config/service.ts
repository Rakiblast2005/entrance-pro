import { db } from "@/lib/db";

export type ExploreFilters = { q?: string; category?: string; state?: string; lifecycle?: string };

const CATEGORIES = ["NATIONAL", "STATE", "PRIVATE_UNIVERSITY", "ADMISSION_PROCESS"] as const;
const LIFECYCLES = ["ACTIVE", "UPCOMING", "UNVERIFIED", "DISCONTINUED"] as const;
type Cat = (typeof CATEGORIES)[number];
type Life = (typeof LIFECYCLES)[number];

/** Resolve a URL slug that may be a former slug/alias (e.g. the earlier mislabelled slug/abbreviation of an exam). */
export async function resolveExamSlug(slugOrAlias: string): Promise<string | null> {
  const key = slugOrAlias.trim().toLowerCase();
  const direct = await db.examination.findUnique({ where: { slug: key }, select: { slug: true } });
  if (direct) return direct.slug;
  const alias = await db.examAlias.findUnique({ where: { aliasKey: key }, select: { examination: { select: { slug: true } } } });
  return alias?.examination.slug ?? null;
}

export async function getExamBySlug(slug: string) {
  return db.examination.findUnique({
    where: { slug },
    include: {
      university: { include: { campuses: { orderBy: { name: "asc" }, include: { programmes: { where: { academicYear: "2027" }, include: { programme: true }, orderBy: { programme: { name: "asc" } } } } } } },
      patterns: { where: { isCurrent: true }, orderBy: { version: "desc" }, take: 1, include: { sections: { orderBy: { position: "asc" }, include: { subject: true } } } },
      keyDates: { orderBy: [{ academicYear: "desc" }, { startsOn: "asc" }] },
      facts: true,
      aliases: true,
      replacedBy: { select: { slug: true, code: true } },
    },
  });
}

/** Non-archived exams for public surfaces (landing). */
export async function listCatalog() {
  return db.examination.findMany({
    where: { isActive: true, lifecycle: { not: "ARCHIVED" } },
    orderBy: [{ lifecycle: "asc" }, { name: "asc" }],
    include: { university: true, patterns: { where: { isCurrent: true }, take: 1 } },
  });
}

export async function exploreExams(f: ExploreFilters, userId: string) {
  const q = f.q?.trim().toLowerCase();
  const category = CATEGORIES.find((c) => c === f.category) as Cat | undefined;
  const lifecycle = LIFECYCLES.find((l) => l === f.lifecycle) as Life | undefined;
  const exams = await db.examination.findMany({
    where: {
      isActive: true, lifecycle: lifecycle ? lifecycle : { not: "ARCHIVED" },
      ...(category ? { category } : {}),
      ...(f.state ? { OR: [{ state: f.state }, { university: { state: f.state } }] } : {}),
      ...(q ? { AND: [{ OR: [
        { name: { contains: q, mode: "insensitive" } }, { code: { contains: q, mode: "insensitive" } }, { fullName: { contains: q, mode: "insensitive" } },
        { conductingAuthority: { contains: q, mode: "insensitive" } }, { university: { name: { contains: q, mode: "insensitive" } } },
        { aliases: { some: { aliasKey: { contains: q } } } },
      ] }] } : {}),
    },
    orderBy: [{ lifecycle: "asc" }, { name: "asc" }],
    include: {
      university: true, keyDates: true,
      patterns: { where: { isCurrent: true }, take: 1, include: { sections: { include: { subject: true } } } },
    },
  });
  const ids = exams.map((e) => e.id);
  const [syllabi, mocks, papers, enrolled, bookmarked, legacyHit] = await Promise.all([
    db.syllabus.findMany({ where: { examinationId: { in: ids } }, select: { examinationId: true, _count: { select: { units: true } } } }),
    db.mockTest.groupBy({ by: ["examinationId"], where: { examinationId: { in: ids }, createdById: null }, _count: true }),
    db.previousYearPaper.groupBy({ by: ["examinationId"], where: { examinationId: { in: ids }, verified: true }, _count: true }),
    db.studentExam.findMany({ where: { userId, archivedAt: null, examinationId: { in: ids } }, select: { examinationId: true } }),
    db.bookmarkedExam.findMany({ where: { userId, examinationId: { in: ids } }, select: { examinationId: true } }),
    q ? db.examAlias.findFirst({ where: { aliasKey: q, kind: "INCORRECT_LEGACY" }, include: { examination: { select: { code: true } } } }) : null,
  ]);
  const unitCount = new Map<string, number>();
  for (const s of syllabi) unitCount.set(s.examinationId, (unitCount.get(s.examinationId) ?? 0) + s._count.units);
  const enrolledSet = new Set(enrolled.map((e) => e.examinationId));
  const rows = [];
  for (const e of exams) {
    let progress: { done: number; total: number } | null = null;
    if (enrolledSet.has(e.id)) {
      const where = { chapter: { unit: { syllabus: { examinationId: e.id } } } };
      const total = await db.topic.count({ where });
      progress = total ? { done: await db.studentProgress.count({ where: { userId, status: { in: ["COMPLETED", "MASTERED"] }, topic: where } }), total } : null;
    }
    rows.push({
      exam: e, enrolled: enrolledSet.has(e.id), bookmarked: bookmarked.some((b) => b.examinationId === e.id), progress,
      units: unitCount.get(e.id) ?? 0, mocks: mocks.find((m) => m.examinationId === e.id)?._count ?? 0, papers: papers.find((p) => p.examinationId === e.id)?._count ?? 0,
    });
  }
  const states = (await db.examination.findMany({ where: { state: { not: null }, lifecycle: { not: "ARCHIVED" } }, select: { state: true }, distinct: ["state"], orderBy: { state: "asc" } })).map((s) => s.state as string);
  return { rows, states, legacyHint: legacyHit ? { alias: legacyHit.alias, code: legacyHit.examination.code } : null };
}

export async function compareExams(slugs: string[]) {
  const unique = [...new Set(slugs)].slice(0, 5);
  const exams = await db.examination.findMany({
    where: { slug: { in: unique }, lifecycle: { not: "ARCHIVED" } },
    include: {
      university: { include: { campuses: { include: { programmes: { where: { academicYear: "2027" }, select: { programmeId: true, status: true } } } } } },
      patterns: { where: { isCurrent: true }, take: 1, include: { sections: { include: { subject: true } } } },
      keyDates: true, facts: true,
    },
  });
  return unique.map((s) => exams.find((e) => e.slug === s)).filter((e): e is NonNullable<typeof e> => !!e);
}

const enrolInclude = { examination: { include: { university: true, keyDates: true, patterns: { where: { isCurrent: true }, take: 1, include: { sections: true } } } } } as const;

/** Active enrolments only (archived/corrected ones are excluded). */
export async function getEnrollments(userId: string) {
  return db.studentExam.findMany({ where: { userId, archivedAt: null }, orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }], include: enrolInclude });
}
export async function getArchivedEnrollments(userId: string) {
  return db.studentExam.findMany({ where: { userId, archivedAt: { not: null } }, orderBy: { archivedAt: "desc" }, include: { examination: { select: { slug: true, lifecycle: true } } } });
}

export const ownerName = (e: { university?: { name: string } | null; conductingAuthority?: string | null }) => e.university?.name ?? e.conductingAuthority ?? "Authority not verified";
