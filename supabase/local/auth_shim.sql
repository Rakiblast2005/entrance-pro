-- LOCAL DEVELOPMENT ONLY. Supabase already provides the `auth` schema, `auth.uid()`
-- and the `anon` / `authenticated` roles. This shim lets the same RLS policies run on plain PostgreSQL.
-- The app (or a test) identifies the current user with:  SET LOCAL app.current_user_id = '<uuid>';
CREATE SCHEMA IF NOT EXISTS auth;

CREATE OR REPLACE FUNCTION auth.uid() RETURNS uuid
LANGUAGE sql STABLE AS $$
  SELECT NULLIF(current_setting('app.current_user_id', true), '')::uuid
$$;

DO $$ BEGIN CREATE ROLE anon NOLOGIN; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE ROLE authenticated NOLOGIN; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
GRANT USAGE ON SCHEMA public, auth TO anon, authenticated;
