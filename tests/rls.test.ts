/**
 * Row-Level-Security tests. Everything runs inside one transaction that is rolled back, so the dev database is untouched.
 * Queries are executed as the restricted `authenticated` role with auth.uid() = a chosen user, exactly like Supabase clients.
 */
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { Client } from "pg";
import { connectionString } from "../scripts/db";

let c: Client;
const A = "00000000-0000-4000-8000-00000000000a";
const B = "00000000-0000-4000-8000-00000000000b";
const ADMIN = "00000000-0000-4000-8000-0000000000ad";
const Q_OK = "00000000-0000-4000-8000-0000000000a1";
const Q_DRAFT = "00000000-0000-4000-8000-0000000000a2";
const ATT_A = "00000000-0000-4000-8000-0000000000c1";
const ATT_B = "00000000-0000-4000-8000-0000000000c2";
const ANS_B = "00000000-0000-4000-8000-0000000000d2";

async function as<T>(uid: string, fn: () => Promise<T>): Promise<T> {
  await c.query("RESET ROLE");
  await c.query("SELECT set_config('app.current_user_id', $1, true)", [uid]);
  await c.query("SET LOCAL ROLE authenticated");
  try { return await fn(); } finally { await c.query("RESET ROLE").catch(() => {}); } // aborted txn: ignore, caller rolls back to savepoint
}
/** Run a statement expected to be rejected; the savepoint keeps the transaction usable. */
async function rejected(uid: string, sql: string, params: unknown[] = []) {
  await c.query("SAVEPOINT t");
  try {
    await as(uid, () => c.query(sql, params));
    await c.query("RELEASE SAVEPOINT t");
    return null;
  } catch (e) {
    await c.query("ROLLBACK TO SAVEPOINT t");
    return (e as Error).message;
  }
}

before(async () => {
  c = new Client({ connectionString: connectionString() });
  await c.connect();
  await c.query("BEGIN");
  for (const [id, email, role] of [[A, "a@rls.test", "STUDENT"], [B, "b@rls.test", "STUDENT"], [ADMIN, "admin@rls.test", "ADMIN"]]) {
    await c.query(`insert into users(id,email,name,role,updated_at) values ($1,$2,$3,$4::"Role",now())`, [id, email, email, role]);
  }
  const { rows: [ex] } = await c.query(`select id from examinations limit 1`);
  const { rows: [sub] } = await c.query(`select id from subjects limit 1`);
  await c.query(`insert into student_exams(id,user_id,examination_id) values (gen_random_uuid(),$1,$3),(gen_random_uuid(),$2,$3)`, [A, B, ex.id]);
  await c.query(`insert into questions(id,examination_id,subject_id,statement,correct_answer,explanation,review_status,content_hash,updated_at)
                 values ($1,$3,$4,'approved q','B','because','APPROVED','rls-hash-1',now()), ($2,$3,$4,'draft q','C','secret','DRAFT','rls-hash-2',now())`, [Q_OK, Q_DRAFT, ex.id, sub.id]);
  const { rows: [m] } = await c.query(`insert into mock_tests(id,examination_id,title,duration_minutes,total_marks) values (gen_random_uuid(),$1,'rls mock',60,10) returning id`, [ex.id]);
  await c.query(`insert into student_attempts(id,user_id,mock_test_id,status,deadline_at) values ($1,$2,$4,'SUBMITTED',now()),($3,$5,$4,'IN_PROGRESS',now()+interval '1 hour')`, [ATT_A, A, ATT_B, m.id, B]);
  await c.query(`insert into student_answers(id,attempt_id,question_id,updated_at) values (gen_random_uuid(),$1,$3,now()),($2,$4,$3,now())`, [ATT_A, ATT_B, Q_OK, ATT_B]);
  // ANS_B id is the 2nd row's id? set explicitly for the update test:
  await c.query(`update student_answers set id=$1 where attempt_id=$2`, [ANS_B, ATT_B]);
});
after(async () => { await c.query("ROLLBACK"); await c.end(); });

describe("RLS: private student data", () => {
  test("a student sees only their own enrolments", async () => {
    const rows = await as(A, async () => (await c.query(`select user_id from student_exams`)).rows);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].user_id, A);
  });
  test("a student cannot read another student's attempts or answers", async () => {
    const att = await as(B, async () => (await c.query(`select id from student_attempts`)).rows);
    assert.deepEqual(att.map((r) => r.id), [ATT_B]);
    const ans = await as(A, async () => (await c.query(`select attempt_id from student_answers`)).rows);
    assert.deepEqual(ans.map((r) => r.attempt_id), [ATT_A]);
  });
  test("a student cannot insert rows for someone else", async () => {
    const { rows: [ex] } = await c.query(`select id from examinations offset 1 limit 1`);
    const err = await rejected(A, `insert into student_exams(id,user_id,examination_id) values (gen_random_uuid(),$1,$2)`, [B, ex.id]);
    assert.match(err ?? "", /row-level security/);
  });
  test("a student cannot update someone else's profile row", async () => {
    const r = await as(B, () => c.query(`update users set name='hacked' where id=$1`, [A]));
    assert.equal(r.rowCount, 0);
  });
  test("password reset tokens are never client-accessible", async () => {
    assert.match((await rejected(A, `select * from password_reset_tokens`)) ?? "", /permission denied/);
  });
});

describe("RLS: privilege escalation & tampering", () => {
  test("a student cannot promote themselves to admin", async () => {
    assert.match((await rejected(A, `update users set role='ADMIN' where id=$1`, [A])) ?? "no error", /row-level security/);
  });
  test("a student can still edit their own name", async () => {
    const r = await as(A, () => c.query(`update users set name='New Name' where id=$1`, [A]));
    assert.equal(r.rowCount, 1);
  });
  test("scoring fields cannot be written by students", async () => {
    assert.match((await rejected(B, `update student_attempts set score=999 where id=$1`, [ATT_B])) ?? "no error", /row-level security/);
    assert.match((await rejected(B, `update student_answers set is_correct=true, marks_awarded=4 where id=$1`, [ANS_B])) ?? "no error", /row-level security/);
  });
  test("a submitted attempt can no longer be modified", async () => {
    const r = await as(A, () => c.query(`update student_answers set selected='A' where attempt_id=$1`, [ATT_A]));
    assert.equal(r.rowCount, 0);
  });
});

describe("RLS: question bank & answer keys", () => {
  test("students only see approved questions", async () => {
    const rows = await as(A, async () => (await c.query(`select id from questions where id = any($1)`, [[Q_OK, Q_DRAFT]])).rows);
    assert.deepEqual(rows.map((r) => r.id), [Q_OK]);
  });
  test("answer keys cannot be read directly from the table", async () => {
    assert.match((await rejected(A, `select correct_answer from questions`)) ?? "no error", /permission denied/);
    assert.match((await rejected(A, `select explanation from questions`)) ?? "no error", /permission denied/);
  });
  test("solution is revealed only after the student has submitted a test containing it", async () => {
    const forA = await as(A, async () => (await c.query(`select * from get_question_solution($1)`, [Q_OK])).rows);
    assert.equal(forA[0]?.correct_answer, "B");
    const forB = await as(B, async () => (await c.query(`select * from get_question_solution($1)`, [Q_OK])).rows);
    assert.equal(forB.length, 0, "B's attempt is still in progress");
  });
});

describe("RLS: catalogue tables & bookmarks", () => {
  test("students can read the catalogue but cannot modify verified dates, facts, or exams", async () => {
    assert.ok((await as(A, async () => (await c.query(`select id from exam_key_dates`)).rows.length)) >= 1);
    const [kd] = (await c.query(`select id from exam_key_dates limit 1`)).rows;
    for (const sql of [`update exam_key_dates set status='VERIFIED' where id='${kd.id}'`, `delete from exam_facts`, `update examinations set status='VERIFIED'`]) {
      const r = await as(A, () => c.query(sql));
      assert.equal(r.rowCount, 0, sql);
    }
    assert.match((await rejected(A, `insert into exam_facts(id,examination_id,key,value,updated_at) select gen_random_uuid(), id, 'k', 'v', now() from examinations limit 1`)) ?? "no error", /row-level security/);
  });
  test("bookmarked exams are private to their owner", async () => {
    const { rows: [ex] } = await c.query(`select id from examinations limit 1`);
    await c.query(`insert into bookmarked_exams(id,user_id,examination_id) values (gen_random_uuid(),$1,$3),(gen_random_uuid(),$2,$3)`, [A, B, ex.id]);
    const mine = await as(A, async () => (await c.query(`select user_id from bookmarked_exams`)).rows);
    assert.deepEqual(mine.map((r) => r.user_id), [A]);
    assert.match((await rejected(A, `insert into bookmarked_exams(id,user_id,examination_id) values (gen_random_uuid(),$1,$2)`, [B, ex.id])) ?? "no error", /row-level security/);
  });
});

describe("RLS: admin", () => {
  test("admin can read all users and drafts; students cannot read audit logs", async () => {
    const users = await as(ADMIN, async () => (await c.query(`select id from users`)).rows.length);
    assert.ok(users >= 3);
    const drafts = await as(ADMIN, async () => (await c.query(`select id from questions where id=$1`, [Q_DRAFT])).rows.length);
    assert.equal(drafts, 1);
    const audit = await as(A, async () => (await c.query(`select id from audit_logs`)).rows.length);
    assert.equal(audit, 0);
  });
});
