import "./_env";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import { Client } from "pg";
import { connectionString } from "../scripts/db";
import { db } from "../src/lib/db";
import { compareExams, exploreExams, getEnrollments, listCatalog, resolveExamSlug } from "../src/lib/exam-config/service";
import { verifiedCountdown } from "../src/lib/exam-config/display";

let c: Client;
before(async () => { c = new Client({ connectionString: connectionString() }); await c.connect(); });
after(async () => { await c.end(); await db.$disconnect(); });
const q = async (sql: string, p: unknown[] = []) => (await c.query(sql, p)).rows;

describe("AME → AEEE correction", () => {
  test("mistaken placeholder exams and institutions are archived, not deleted", async () => {
    const ex = await q(`select slug, lifecycle, status, is_active, archived_at, archive_reason from examinations where slug in ('ame-sample-a','ame-sample-b')`);
    assert.ok(ex.length === 0 || ex.length === 2, "upgraded databases keep both rows (archived, not deleted); fresh installs never create them");
    for (const e of ex) { assert.equal(e.lifecycle, "ARCHIVED"); assert.equal(e.status, "ARCHIVED"); assert.equal(e.is_active, false); assert.ok(e.archived_at); assert.match(e.archive_reason, /AEEE/); }
    const un = await q(`select status, archived_at from universities where slug in ('sample-ame-a','sample-ame-b')`);
    for (const u of un) { assert.equal(u.status, "ARCHIVED"); assert.ok(u.archived_at); }
  });
  test("archived enrolments are kept, flagged, never silently converted to AEEE", async () => {
    const rows = await q(`select se.archived_at, se.is_primary, e.slug from student_exams se join examinations e on e.id=se.examination_id where e.slug in ('ame-sample-a','ame-sample-b')`);
    for (const r of rows) { assert.ok(r.archived_at); assert.equal(r.is_primary, false); }
    const aeee = await q(`select count(*)::int n from student_exams se join examinations e on e.id=se.examination_id join users u on u.id=se.user_id where e.slug='aeee' and u.email in ('ame.only@example.com')`);
    assert.equal(aeee[0].n, 0, "no automatic AEEE enrolment");
  });
  test("no active catalogue record mentions Aircraft/AME (except the explicit legacy alias)", async () => {
    const hits = await q(`select slug from examinations where lifecycle <> 'ARCHIVED' and (name ~* 'aircraft' or coalesce(description,'') ~* 'aircraft|maintenance engineering' or coalesce(notes,'') ~* 'aircraft maintenance' or code ~* '^ame\\b')`);
    assert.deepEqual(hits, []);
    const alias = await q(`select a.kind, e.slug from exam_aliases a join examinations e on e.id=a.examination_id where a.alias_key='ame'`);
    assert.deepEqual(alias, [{ kind: "INCORRECT_LEGACY", slug: "aeee" }]);
  });
  test("archived exams are excluded from public listings and cannot appear as upcoming", async () => {
    assert.ok(!(await listCatalog()).some((e) => e.lifecycle === "ARCHIVED"));
    const { rows } = await exploreExams({}, "00000000-0000-4000-8000-000000000000");
    assert.ok(!rows.some((r) => r.exam.lifecycle === "ARCHIVED"));
    for (const r of rows.filter((x) => x.exam.lifecycle === "DISCONTINUED")) assert.equal(verifiedCountdown(r.exam.keyDates), null);
  });
  test("search for the old 'AME' label finds AEEE and explains the correction", async () => {
    const res = await exploreExams({ q: "AME" }, "00000000-0000-4000-8000-000000000000");
    assert.ok(res.rows.some((r) => r.exam.slug === "aeee"));
    assert.equal(res.legacyHint?.code, "AEEE");
  });
  test("SNUEEE was corrected to SNUCEE; old slug/aliases still resolve", async () => {
    assert.equal(await resolveExamSlug("snueee"), "snucee");
    assert.equal(await resolveExamSlug("AME"), "aeee");
    assert.equal(await resolveExamSlug("no-such-exam"), null);
    assert.equal((await q(`select count(*)::int n from examinations where code='SNUEEE'`))[0].n, 0);
  });
});

describe("AEEE configuration", () => {
  test("identity: Amrita Entrance Examination – Engineering, Amrita Vishwa Vidyapeetham, official source", async () => {
    const [e] = await q(`select e.*, u.name uname from examinations e join universities u on u.id=e.university_id where e.slug='aeee'`);
    assert.equal(e.code, "AEEE"); assert.match(e.name, /Amrita Entrance Examination/); assert.equal(e.uname, "Amrita Vishwa Vidyapeetham");
    assert.equal(e.category, "PRIVATE_UNIVERSITY"); assert.equal(e.lifecycle, "ACTIVE"); assert.equal(e.status, "VERIFIED");
    assert.match(e.source_url, /^https:\/\/www\.amrita\.edu\//); assert.ok(e.verified_at);
  });
  test("verified key dates carry sources; exam window is stored as a range", async () => {
    const d = await q(`select k.kind, to_char(k.starts_on,'YYYY-MM-DD') s, to_char(k.ends_on,'YYYY-MM-DD') en, k.status, k.source_url, k.verified_at from exam_key_dates k join examinations e on e.id=k.examination_id where e.slug='aeee' order by k.kind`);
    const win = d.find((x) => x.kind === "EXAM_WINDOW");
    assert.deepEqual([win.s, win.en, win.status], ["2027-04-15", "2027-05-07", "VERIFIED"]);
    for (const x of d.filter((y) => y.status === "VERIFIED")) { assert.ok(x.source_url); assert.ok(x.verified_at); }
  });
  test("pattern does not invent marks; negative marking & counts come from the official FAQ reference", async () => {
    const [p] = await q(`select p.* from exam_patterns p join examinations e on e.id=p.examination_id where e.slug='aeee'`);
    assert.ok(p.total_marks === null || typeof p.total_marks === "number"); assert.ok(["PENDING","VERIFIED"].includes(p.status)); assert.equal(p.total_questions, 100); assert.equal(p.duration_minutes, 150);
    const secs = await q(`select marks_per_question m from exam_sections where pattern_id=$1`, [p.id]);
    assert.ok(secs.every((s) => s.m === null));
  });
  test("campuses are independent: 8 campuses, programme lists differ, all still PENDING confirmation", async () => {
    const camp = await q(`select count(*)::int n from campuses c join universities u on u.id=c.university_id where u.slug='amrita'`);
    assert.equal(camp[0].n, 8);
    const per = await q(`select c.slug, count(*)::int n, bool_and(cp.status='PENDING') pending from campus_programmes cp join campuses c on c.id=cp.campus_id group by c.slug order by c.slug`);
    assert.equal(new Set(per.map((r) => r.n)).size > 3, true, "campuses must not share one identical programme list");
    assert.ok(per.every((r) => r.pending));
    assert.ok((await q(`select 1 from campus_programmes cp join programmes p on p.id=cp.programme_id join campuses c on c.id=cp.campus_id where c.slug='coimbatore' and p.slug='aee'`)).length === 1, "Aerospace Engineering (a degree) is offered at Coimbatore");
    assert.equal((await q(`select 1 from campus_programmes cp join programmes p on p.id=cp.programme_id join campuses c on c.id=cp.campus_id where c.slug='faridabad' and p.slug='aee'`)).length, 0);
  });
});

describe("catalogue completeness & honesty", () => {
  const NEEDED = ["jee-main","jee-advanced","bitsat","cuet-ug","iiith-ugee","viteee","srmjeee","aeee","snucee","met","kiitee","lpunest","gitam-gat","saeee","hitseee","beee","cuee","cusat-cat","comedk-uget","kcet","mht-cet","wbjee","ap-eapcet","tg-eapcet","keam","gujcet","assam-cee","cg-pet","hpcet","jkcet","tnea","josaa","csab","jac-delhi","pessat"];
  test("all requested examinations and admission processes exist exactly once", async () => {
    const have = new Set((await q(`select slug from examinations`)).map((r) => r.slug));
    for (const s of NEEDED) assert.ok(have.has(s), `missing ${s}`);
    assert.equal((await q(`select count(*)::int n from (select slug from examinations group by slug having count(*)>1) d`))[0].n, 0);
  });
  test("counselling processes are not entrance exams; PESSAT is discontinued, not active", async () => {
    for (const s of ["tnea", "josaa", "csab", "jac-delhi"]) assert.equal((await q(`select category from examinations where slug=$1`, [s]))[0].category, "ADMISSION_PROCESS");
    const [p] = await q(`select lifecycle, status, source_url from examinations where slug='pessat'`);
    assert.deepEqual([p.lifecycle, p.status], ["DISCONTINUED", "VERIFIED"]); assert.match(p.source_url, /pes\.edu/);
  });
  test("VERIFIED means sourced: records, key dates and facts all carry a source URL and verification time", async () => {
    assert.deepEqual(await q(`select slug from examinations where status='VERIFIED' and (source_url is null or verified_at is null)`), []);
    assert.deepEqual(await q(`select id from exam_key_dates where status='VERIFIED' and (source_url is null or verified_at is null)`), []);
    assert.deepEqual(await q(`select id from exam_facts where status='VERIFIED' and (source_url is null or verified_at is null)`), []);
  });
  test("unverified catalogue entries have no dates, patterns, or official links invented", async () => {
    const rows = await q(`select e.slug from examinations e where e.status='PENDING' and e.lifecycle='UNVERIFIED'
      and (exists (select 1 from exam_key_dates k where k.examination_id=e.id and k.status='VERIFIED')
        or e.official_exam_date is not null or e.official_website is not null)`);
    assert.deepEqual(rows, []);
    const third = await q(`select k.status from exam_key_dates k join examinations e on e.id=k.examination_id where e.slug='snucee'`);
    assert.ok(third.length > 0 && third.every((t) => t.status === "PENDING"), "third-party SNUCEE dates must stay unverified");
  });
  test("no ACTIVE or UPCOMING exam is unverified", async () => {
    assert.deepEqual(await q(`select slug from examinations where lifecycle in ('ACTIVE','UPCOMING') and status <> 'VERIFIED'`), []);
  });
});

describe("explore & compare", () => {
  const nobody = "00000000-0000-4000-8000-000000000000";
  test("filters: category, state, search by university/alias", async () => {
    const state = await exploreExams({ category: "STATE" }, nobody);
    assert.ok(state.rows.length >= 11 && state.rows.every((r) => r.exam.category === "STATE"));
    const kerala = await exploreExams({ state: "Kerala" }, nobody);
    assert.ok(kerala.rows.some((r) => r.exam.slug === "keam") && kerala.rows.some((r) => r.exam.slug === "cusat-cat"));
    assert.ok((await exploreExams({ q: "amrita" }, nobody)).rows.some((r) => r.exam.slug === "aeee"));
    assert.ok((await exploreExams({ q: "jee mains" }, nobody)).rows.some((r) => r.exam.slug === "jee-main"), "alias search");
  });
  test("availability counts are real (nothing is faked)", async () => {
    const { rows } = await exploreExams({ q: "aeee" }, nobody);
    const r = rows.find((x) => x.exam.slug === "aeee")!;
    assert.ok([r.units, r.mocks, r.papers].every((n) => typeof n === "number" && n >= 0));
  });
  test("compare accepts up to 5 distinct exams, preserves order, excludes archived", async () => {
    const six = ["aeee", "viteee", "srmjeee", "jee-main", "bitsat", "kcet"];
    const res = await compareExams([...six, "aeee", "ame-sample-a"]);
    assert.deepEqual(res.map((e) => e.slug), six.slice(0, 5));
    assert.deepEqual((await compareExams(["ame-sample-a"])).length, 0);
  });
});

describe("multi-examination enrolment (service level)", () => {
  const email = "multi.enrol.test@example.com";
  after(async () => { await db.user.deleteMany({ where: { email } }); });
  test("several active enrolments, one primary; archived ones are excluded", async () => {
    const user = await db.user.create({ data: { email, name: "Multi", passwordHash: null } });
    const ids = Object.fromEntries((await db.examination.findMany({ where: { slug: { in: ["aeee", "viteee", "jee-main", "met"] } }, select: { id: true, slug: true } })).map((e) => [e.slug, e.id]));
    await db.studentExam.createMany({ data: [
      { userId: user.id, examinationId: ids.viteee, isPrimary: true, targetExamDate: new Date("2027-04-20") },
      { userId: user.id, examinationId: ids.aeee, targetScore: 80 }, { userId: user.id, examinationId: ids["jee-main"] },
      { userId: user.id, examinationId: ids.met, archivedAt: new Date(), archiveReason: "test" } ] });
    const active = await getEnrollments(user.id);
    assert.deepEqual(active.map((a) => a.examination.slug).sort(), ["aeee", "jee-main", "viteee"]);
    assert.equal(active.filter((a) => a.isPrimary).length, 1);
    assert.equal(active[0].examination.slug, "viteee");
  });
});

describe("pattern versioning & attempts", () => {
  test("a new pattern version never overwrites history; attempts keep the version they used", async () => {
    await c.query("BEGIN");
    try {
      const [ex] = await q(`select id from examinations where slug='srmjeee'`);
      const [v1] = await q(`select id, version, total_questions from exam_patterns where examination_id=$1 order by version limit 1`, [ex.id]);
      const [u] = await q(`insert into users(id,email,name,updated_at) values (gen_random_uuid(),'ver.test@example.com','V',now()) returning id`);
      const [m] = await q(`insert into mock_tests(id,examination_id,pattern_id,title,duration_minutes,total_marks) values (gen_random_uuid(),$1,$2,'t',60,10) returning id`, [ex.id, v1.id]);
      const [att] = await q(`insert into student_attempts(id,user_id,mock_test_id,deadline_at,pattern_id,pattern_version) values (gen_random_uuid(),$1,$2,now()+interval '1 h',$3,$4) returning id`, [u.id, m.id, v1.id, v1.version]);
      await q(`update exam_patterns set is_current=false where examination_id=$1`, [ex.id]);
      await q(`insert into exam_patterns(id,examination_id,version,label,academic_year,duration_minutes,total_questions,total_marks,negative_marking,updated_at,status) values (gen_random_uuid(),$1,$2,'2028 pattern','2028',120,90,90,true,now(),'PENDING')`, [ex.id, v1.version + 1]);
      const [after2] = await q(`select a.pattern_version, p.total_questions, p.version from student_attempts a join exam_patterns p on p.id=a.pattern_id where a.id=$1`, [att.id]);
      assert.equal(after2.pattern_version, v1.version); assert.equal(after2.version, v1.version); assert.equal(after2.total_questions, v1.total_questions);
      assert.equal((await q(`select count(*)::int n from exam_patterns where examination_id=$1`, [ex.id]))[0].n, 2);
      const dup = await c.query(`insert into exam_patterns(id,examination_id,version,label,duration_minutes,total_questions,negative_marking,updated_at) values (gen_random_uuid(),$1,$2,'dup',1,1,false,now())`, [ex.id, v1.version]).then(() => "inserted", () => "rejected");
      assert.equal(dup, "rejected", "same version number cannot be reused");
    } finally { await c.query("ROLLBACK"); }
  });
});

describe("repository hygiene", () => {
  const ALLOW = new Set(["src/components/exam/archive-notice.tsx", "prisma/seed/seed.ts"]);
  function walk(dir: string): string[] { return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]); }
  test("no stray AME / aircraft references in application source (allow-listed explanatory files only)", () => {
    const bad = [...walk("src"), ...walk("prisma/seed")].filter((f) => /\.(tsx?|css)$/.test(f)).filter((f) => !ALLOW.has(f.replace(/\\/g, "/")))
      .filter((f) => /\bAME\b|aircraft/i.test(fs.readFileSync(f, "utf8")));
    assert.deepEqual(bad, []);
  });
});
