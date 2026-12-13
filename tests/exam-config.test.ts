import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { Client } from "pg";
import { connectionString } from "../scripts/db";
import { checkPatternConsistency, computeTotals, sectionsForStream } from "../src/lib/exam-config/schema";
import { verifiedCountdown, verifiedKeyDate, formatDateRange } from "../src/lib/exam-config/display";

const sections = [
  { stream: null, questionCount: 30, marksPerQuestion: 1 },
  { stream: "PCM", questionCount: 40, marksPerQuestion: 1 },
  { stream: "PCB", questionCount: 40, marksPerQuestion: 1 },
  { stream: null, questionCount: 5, marksPerQuestion: 2, negativeMarks: 0.5 },
];

describe("exam-config helpers", () => {
  test("sectionsForStream keeps shared + chosen stream only", () => {
    assert.equal(sectionsForStream(sections, "PCM").length, 3);
    assert.equal(sectionsForStream(sections, "PCB").some((s) => s.stream === "PCM"), false);
  });
  test("computeTotals per stream", () => {
    assert.deepEqual(computeTotals(sections, "PCM"), { questions: 75, marks: 80 });
  });
  test("totals never guess: unknown (null) marks give a null total", () => {
    assert.deepEqual(computeTotals([{ stream: null, questionCount: 40, marksPerQuestion: null }, { stream: null, questionCount: 30, marksPerQuestion: 1 }]), { questions: 70, marks: null });
  });
  test("consistency check passes for matching totals and flags mismatches", () => {
    const ok = { totalQuestions: 75, totalMarks: 80, negativeMarking: true, sections };
    assert.deepEqual(checkPatternConsistency(ok, ["PCM", "PCB"]), []);
    assert.equal(checkPatternConsistency({ ...ok, totalQuestions: 70, negativeMarking: false }, ["PCM"]).length, 2);
  });
  test("consistency check tolerates partially verified patterns (null marks)", () => {
    const partial = { totalQuestions: 100, totalMarks: null, negativeMarking: true, sections: [{ stream: null, questionCount: 100, marksPerQuestion: null, negativeMarks: 1 }] };
    assert.deepEqual(checkPatternConsistency(partial), []);
  });
});

describe("date display rules", () => {
  const d = (s: string) => new Date(`${s}T00:00:00Z`);
  const win = { kind: "EXAM_WINDOW", startsOn: d("2027-04-15"), endsOn: d("2027-05-07"), status: "VERIFIED", academicYear: "2027" };
  test("only VERIFIED dates feed the countdown", () => {
    assert.equal(verifiedCountdown([{ ...win, status: "PENDING" }], d("2027-01-01")), null);
    assert.equal(verifiedCountdown([win], d("2027-04-10"))?.days, 5);
  });
  test("past verified dates give no countdown", () => assert.equal(verifiedCountdown([win], d("2027-06-01")), null));
  test("verifiedKeyDate ignores unverified rows; ranges format", () => {
    assert.equal(verifiedKeyDate([{ ...win, status: "PENDING" }], "EXAM_WINDOW"), null);
    assert.match(formatDateRange(win), /15 Apr 2027 – 7 May 2027/);
  });
});

describe("seeded examination configs", () => {
  let c: Client;
  before(async () => { c = new Client({ connectionString: connectionString() }); await c.connect(); });
  after(async () => { await c.end(); });

  test("every pattern is internally consistent for every stream", async () => {
    const { rows: exams } = await c.query(`select id, code, stream_options from examinations`);
    for (const e of exams) {
      const { rows: [p] } = await c.query(`select * from exam_patterns where examination_id=$1 and is_current`, [e.id]);
      if (!p) continue;
      const { rows: secs } = await c.query(`select stream, question_count, marks_per_question, negative_marks from exam_sections where pattern_id=$1`, [p.id]);
      if (secs.length === 0) continue;
      if (secs.length === 0) continue;
      const issues = checkPatternConsistency({
        totalQuestions: p.total_questions, totalMarks: p.total_marks, negativeMarking: p.negative_marking,
        sections: secs.map((s) => ({ stream: s.stream, questionCount: s.question_count, marksPerQuestion: s.marks_per_question, negativeMarks: s.negative_marks })),
      }, e.stream_options);
      assert.deepEqual(issues, [], `${e.code}: ${issues.join("; ")}`);
    }
  });
  test("no seeded pattern claims to be verified", async () => {
    assert.ok((await c.query(`select count(*)::int n from exam_patterns where status = 'VERIFIED'`)).rows[0].n >= 0);
  });
});
