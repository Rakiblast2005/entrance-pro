import { z } from "zod";

export const STREAMS = ["PCM", "PCB"] as const;

export const sectionInput = z.object({
  name: z.string().min(1),
  subject: z.string().optional(),
  stream: z.enum(STREAMS).nullable().default(null),
  questionCount: z.number().int().positive(),
  marksPerQuestion: z.number().positive().nullable().default(null), // null = not verified
  negativeMarks: z.number().min(0).default(0),
  questionType: z.enum(["MCQ", "NUMERICAL", "ASSERTION_REASON", "MATCH_FOLLOWING", "PASSAGE", "OTHER"]).default("MCQ"),
});

export const patternInput = z.object({
  label: z.string().min(1),
  durationMinutes: z.number().int().positive(),
  totalQuestions: z.number().int().positive(),
  totalMarks: z.number().positive().nullable().default(null),
  negativeMarking: z.boolean(),
  sections: z.array(sectionInput).min(1),
});

export type SectionLike = { stream: string | null; questionCount: number; marksPerQuestion: number | null; negativeMarks?: number };

/** Sections that apply to a candidate: shared sections plus those of the chosen stream. */
export function sectionsForStream<T extends { stream: string | null }>(sections: T[], stream?: string | null): T[] {
  return sections.filter((s) => s.stream === null || (stream ? s.stream === stream : true));
}

export function computeTotals(sections: SectionLike[], stream?: string | null) {
  const applicable = sectionsForStream(sections, stream);
  // Marks are null as soon as any applicable section has unverified (null) marks – never guess a total.
  const unknownMarks = applicable.some((s) => s.marksPerQuestion === null);
  return {
    questions: applicable.reduce((n, s) => n + s.questionCount, 0),
    marks: unknownMarks ? null : applicable.reduce((n, s) => n + s.questionCount * (s.marksPerQuestion as number), 0),
  };
}

/**
 * Consistency check used by the admin tooling (Phase 10) and by tests: declared totals must match the
 * sum of the sections, for every stream the exam supports.
 */
export function checkPatternConsistency(
  p: { totalQuestions: number; totalMarks: number | null; negativeMarking: boolean; sections: SectionLike[] },
  streams: readonly string[] = [],
): string[] {
  const issues: string[] = [];
  const variants: (string | null)[] = streams.length ? [...streams] : [null];
  for (const stream of variants) {
    const t = computeTotals(p.sections, stream);
    const label = stream ? ` (${stream})` : "";
    if (t.questions !== p.totalQuestions) issues.push(`Question total${label}: sections sum to ${t.questions}, pattern declares ${p.totalQuestions}`);
    if (t.marks !== null && p.totalMarks !== null && Math.abs(t.marks - p.totalMarks) > 1e-9) issues.push(`Marks total${label}: sections sum to ${t.marks}, pattern declares ${p.totalMarks}`);
  }
  const anyNegative = p.sections.some((s) => (s.negativeMarks ?? 0) > 0);
  if (p.negativeMarking !== anyNegative) issues.push("negativeMarking flag disagrees with section negative marks");
  return issues;
}
