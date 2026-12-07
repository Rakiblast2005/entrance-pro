/** Shared presentation rules: unknown values are always shown as "Not verified" / "Not available", never guessed. */
export const NOT_VERIFIED = "Not verified";
export const NOT_AVAILABLE = "Not available";

export const CATEGORY_LABEL: Record<string, string> = {
  NATIONAL: "National level",
  STATE: "State level",
  PRIVATE_UNIVERSITY: "Private / university",
  ADMISSION_PROCESS: "Admission process",
};
export const LIFECYCLE_LABEL: Record<string, string> = {
  ACTIVE: "Active", UPCOMING: "Upcoming", UNVERIFIED: "Unverified", DISCONTINUED: "Discontinued", ARCHIVED: "Archived",
};
export const KEY_DATE_LABEL: Record<string, string> = {
  APPLICATION_OPEN: "Application opens", APPLICATION_CLOSE: "Application closes", EXAM_WINDOW: "Exam window", EXAM_DATE: "Exam date",
  SLOT_BOOKING: "Slot booking", ADMIT_CARD: "Admit card", RESULT: "Result", COUNSELLING: "Counselling", OTHER: "Other",
};
export const FACT_LABEL: Record<string, string> = {
  official_name: "Official name", mode: "Exam mode", eligibility_note: "Eligibility", application_fee: "Application fee",
  counselling: "Counselling", admission_route: "Admission route", languages: "Languages", information_handbook: "Information handbook",
  fee_structure_document: "Fee structure document", btech_admission_route: "B.Tech admission route",
};

type KeyDateLike = { kind: string; startsOn: Date | null; endsOn: Date | null; status: string; academicYear: string; label?: string | null };
type FactLike = { key: string; value: string; status: string; academicYear: string };

const fmt = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function formatDateRange(k: Pick<KeyDateLike, "startsOn" | "endsOn">): string {
  if (k.startsOn && k.endsOn && k.startsOn.getTime() !== k.endsOn.getTime()) return `${fmt(k.startsOn)} – ${fmt(k.endsOn)}`;
  const d = k.startsOn ?? k.endsOn;
  return d ? fmt(d) : NOT_AVAILABLE;
}

/** Latest-year date of a kind, only if officially verified. */
export function verifiedKeyDate<T extends KeyDateLike>(dates: T[], kind: string): T | null {
  const hits = dates.filter((d) => d.kind === kind && d.status === "VERIFIED").sort((a, b) => b.academicYear.localeCompare(a.academicYear));
  return hits[0] ?? null;
}
export function anyKeyDate<T extends KeyDateLike>(dates: T[], kind: string): T | null {
  const hits = dates.filter((d) => d.kind === kind).sort((a, b) => b.academicYear.localeCompare(a.academicYear));
  return hits[0] ?? null;
}
export function fact<T extends FactLike>(facts: T[], key: string): T | null {
  return facts.filter((f) => f.key === key).sort((a, b) => b.academicYear.localeCompare(a.academicYear))[0] ?? null;
}

/** Days until the start of a VERIFIED exam window/date; null when there is no verified future date. */
export function verifiedCountdown(dates: KeyDateLike[], now = new Date()): { days: number; label: string } | null {
  const cand = ["EXAM_WINDOW", "EXAM_DATE"].map((k) => verifiedKeyDate(dates, k)).filter((d): d is KeyDateLike => !!d && !!d.startsOn);
  const starts = cand.map((d) => d.startsOn as Date).sort((a, b) => a.getTime() - b.getTime());
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const next = starts.find((d) => d.getTime() >= today);
  if (!next) return null;
  return { days: Math.round((next.getTime() - today) / 86_400_000), label: fmt(next) };
}
