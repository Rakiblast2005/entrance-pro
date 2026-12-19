import { db } from "@/lib/db";

const TZ = "Asia/Kolkata";

/** Today's date in India as "YYYY-MM-DD". */
export function todayIST(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(now);
}

function addDays(iso: string, n: number): string {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export type StreakInfo = { current: number; longest: number; studiedToday: boolean };

export function computeStreak(days: string[], today: string = todayIST()): StreakInfo {
  const set = new Set(days);
  const studiedToday = set.has(today);
  const yesterday = addDays(today, -1);

  // A streak stays alive if the student studied yesterday but not yet today.
  let cursor: string | null = studiedToday ? today : set.has(yesterday) ? yesterday : null;
  let current = 0;
  while (cursor && set.has(cursor)) {
    current++;
    cursor = addDays(cursor, -1);
  }

  let longest = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of [...set].sort()) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = d;
  }
  return { current, longest, studiedToday };
}

/** Call this whenever a student does something that counts as studying. Never throws. */
export async function recordStudyActivity(userId: string): Promise<void> {
  try {
    const day = new Date(todayIST() + "T00:00:00.000Z");
    await db.studyActivity.upsert({
      where: { userId_day: { userId, day } },
      update: {},
      create: { userId, day },
    });
  } catch (error) {
    console.error("recordStudyActivity failed", error);
  }
}

/** Used by the dashboard. Returns zeros if anything goes wrong, so the page never breaks. */
export async function getStreak(userId: string): Promise<StreakInfo> {
  try {
    const rows = await db.studyActivity.findMany({
      where: { userId },
      select: { day: true },
      orderBy: { day: "desc" },
      take: 400,
    });
    return computeStreak(rows.map((r) => r.day.toISOString().slice(0, 10)));
  } catch (error) {
    console.error("getStreak failed", error);
    return { current: 0, longest: 0, studiedToday: false };
  }
}
