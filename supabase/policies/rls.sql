-- ENTRANCE PRO – Row Level Security policies (idempotent; safe to re-run).
-- Works on Supabase (auth.uid() = JWT subject) and on local Postgres with supabase/local/auth_shim.sql.
-- IMPORTANT: users.id must equal the Supabase auth user id when you migrate to Supabase Auth.
-- The Next.js server connects with a privileged role (bypasses RLS) and ALSO enforces ownership in code;
-- RLS is defence in depth and protects direct client access (PostgREST / supabase-js).

-- ───────── helpers (SECURITY DEFINER avoids recursive policy evaluation on "users") ─────────
CREATE OR REPLACE FUNCTION public.current_user_role() RETURNS "Role"
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT role FROM public.users WHERE id = auth.uid()
$$;

CREATE OR REPLACE FUNCTION public.is_admin() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE((SELECT role = 'ADMIN' FROM public.users WHERE id = auth.uid()), false)
$$;

CREATE OR REPLACE FUNCTION public.is_staff() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE((SELECT role IN ('ADMIN','REVIEWER') FROM public.users WHERE id = auth.uid()), false)
$$;

-- Answers/explanations are only revealed for questions in a test the caller has already SUBMITTED.
CREATE OR REPLACE FUNCTION public.get_question_solution(q uuid)
RETURNS TABLE (correct_answer text, explanation text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT qq.correct_answer, qq.explanation
  FROM public.questions qq
  WHERE qq.id = q
    AND (public.is_staff() OR EXISTS (
      SELECT 1 FROM public.student_answers sa
      JOIN public.student_attempts at ON at.id = sa.attempt_id
      WHERE sa.question_id = q AND at.user_id = auth.uid() AND at.status IN ('SUBMITTED','EXPIRED')))
$$;

-- ───────── reset: drop existing policies so the script is re-runnable ─────────
DO $$ DECLARE r record; BEGIN
  FOR r IN SELECT tablename, policyname FROM pg_policies WHERE schemaname = 'public' LOOP
    EXECUTE format('DROP POLICY %I ON public.%I', r.policyname, r.tablename);
  END LOOP;
END $$;

-- ───────── enable RLS everywhere ─────────
DO $$ DECLARE r record; BEGIN
  FOR r IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', r.tablename);
  END LOOP;
END $$;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
-- Hide answer keys from direct table reads; use get_question_solution() instead.
REVOKE SELECT ON public.questions FROM authenticated;
GRANT SELECT (id, examination_id, subject_id, chapter_id, topic_id, paper_id, statement, type, difficulty,
              source, year, marks, negative_marks, review_status, is_sample, created_at, updated_at)
  ON public.questions TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_question_solution(uuid), public.is_admin(), public.is_staff() TO authenticated;
REVOKE ALL ON public.password_reset_tokens FROM authenticated;      -- never client-accessible

-- ───────── users ─────────
CREATE POLICY users_select_own   ON public.users FOR SELECT TO authenticated USING (id = auth.uid() OR public.is_admin());
CREATE POLICY users_update_own   ON public.users FOR UPDATE TO authenticated
  USING (id = auth.uid()) WITH CHECK (id = auth.uid() AND role = public.current_user_role());  -- cannot self-promote
CREATE POLICY users_admin_all    ON public.users FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ───────── student-owned data (owner-only) ─────────
CREATE POLICY own_all ON public.student_profiles     FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY own_all ON public.student_exams        FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY own_all ON public.student_progress     FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY own_all ON public.study_plans          FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY own_all ON public.saved_questions      FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY own_all ON public.bookmarked_chapters  FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY own_all ON public.bookmarked_exams     FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY own_read   ON public.notifications     FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY own_update ON public.notifications     FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY own_delete ON public.notifications     FOR DELETE TO authenticated USING (user_id = auth.uid());
CREATE POLICY own_read   ON public.performance_reports FOR SELECT TO authenticated USING (user_id = auth.uid());  -- written server-side only
CREATE POLICY admin_read ON public.student_profiles  FOR SELECT TO authenticated USING (public.is_admin());

-- ───────── attempts & answers (students cannot tamper with scoring fields) ─────────
CREATE POLICY att_select ON public.student_attempts FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY att_insert ON public.student_attempts FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND status = 'IN_PROGRESS' AND score IS NULL);
CREATE POLICY att_update ON public.student_attempts FOR UPDATE TO authenticated
  USING (user_id = auth.uid() AND status = 'IN_PROGRESS')
  WITH CHECK (user_id = auth.uid() AND status = 'IN_PROGRESS' AND score IS NULL);

CREATE POLICY ans_select ON public.student_answers FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.student_attempts a WHERE a.id = attempt_id AND a.user_id = auth.uid()));
CREATE POLICY ans_write  ON public.student_answers FOR INSERT TO authenticated
  WITH CHECK (is_correct IS NULL AND marks_awarded IS NULL AND EXISTS
    (SELECT 1 FROM public.student_attempts a WHERE a.id = attempt_id AND a.user_id = auth.uid() AND a.status = 'IN_PROGRESS'));
CREATE POLICY ans_update ON public.student_answers FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.student_attempts a WHERE a.id = attempt_id AND a.user_id = auth.uid() AND a.status = 'IN_PROGRESS'))
  WITH CHECK (is_correct IS NULL AND marks_awarded IS NULL);

-- ───────── mock tests ─────────
CREATE POLICY mock_read   ON public.mock_tests FOR SELECT TO authenticated USING (created_by_id IS NULL OR created_by_id = auth.uid() OR public.is_admin());
CREATE POLICY mock_insert ON public.mock_tests FOR INSERT TO authenticated WITH CHECK (created_by_id = auth.uid() OR public.is_admin());
CREATE POLICY mock_admin  ON public.mock_tests FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY mtq_read    ON public.mock_test_questions FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.mock_tests m WHERE m.id = mock_test_id));  -- inherits mock_tests visibility
CREATE POLICY mtq_admin   ON public.mock_test_questions FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ───────── question bank (only approved questions are visible to students) ─────────
CREATE POLICY q_read  ON public.questions FOR SELECT TO authenticated USING (review_status = 'APPROVED' OR public.is_staff());
CREATE POLICY q_staff ON public.questions FOR ALL TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());
CREATE POLICY qo_read ON public.question_options FOR SELECT TO authenticated
  USING (public.is_staff() OR EXISTS (SELECT 1 FROM public.questions q WHERE q.id = question_id AND q.review_status = 'APPROVED'));
CREATE POLICY qo_staff ON public.question_options FOR ALL TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());
CREATE POLICY pyq_read ON public.previous_year_papers FOR SELECT TO authenticated USING (verified OR public.is_staff());
CREATE POLICY pyq_staff ON public.previous_year_papers FOR ALL TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());

-- ───────── shared reference data: readable by every signed-in user, writable by admins ─────────
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['universities','examinations','exam_patterns','exam_sections','exam_aliases','exam_key_dates','exam_facts','campuses','programmes','campus_programmes','subjects','syllabi','units','chapters','topics','announcements']
  LOOP
    EXECUTE format('CREATE POLICY ref_read  ON public.%I FOR SELECT TO authenticated USING (true)', t);
    EXECUTE format('CREATE POLICY ref_admin ON public.%I FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin())', t);
  END LOOP;
END $$;

-- ───────── admin-only ─────────
CREATE POLICY admin_only ON public.admin_users    FOR ALL    TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY admin_only ON public.monitor_sources FOR ALL   TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY admin_read ON public.audit_logs     FOR SELECT TO authenticated USING (public.is_admin());
-- password_reset_tokens: RLS enabled, no policy → no client access at all.
