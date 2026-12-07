# Connecting Supabase later

> Status: **documented, not yet implemented or tested.** The app runs today on local PostgreSQL with built-in
> email + password auth. This guide describes the intended migration; nothing here has been run against a real Supabase project.

The architecture keeps this a small, contained change:

| Concern | Where it lives today | What changes for Supabase |
|---|---|---|
| Database | `DATABASE_URL` (Prisma + `pg`) | Point `DATABASE_URL` at the Supabase Postgres connection string |
| Schema | `prisma/migrations` | Apply the same migrations to Supabase |
| Row-Level Security | `supabase/policies/rls.sql` | Run it as-is (Supabase already provides `auth.uid()`); skip `auth_shim.sql` |
| Authentication | `src/lib/auth/*` behind the `AuthProvider` interface | Add a Supabase provider and swap session reading |
| Google sign-in | not enabled | Enabled in Supabase Auth, no custom OAuth code needed |

## 1. Database
1. Create a Supabase project. In *Project Settings → Database* copy the **direct** connection string (port 5432).
2. Put it in `DATABASE_URL`, then run `npm run db:migrate` (or `npm run db:migrate:prisma`).
3. Run `supabase/policies/rls.sql` in the SQL editor. **Do not** run `supabase/local/auth_shim.sql` – it is for plain Postgres only.
4. Optional: `npm run db:seed` for the SAMPLE exam configurations (the dev admin seed is skipped when `NODE_ENV=production`).

For serverless hosting use the pooled connection string (port 6543, `?pgbouncer=true`) at runtime and the direct one for migrations.

## 2. Identity mapping
`users.id` must equal `auth.users.id`, which is what the RLS policies compare with `auth.uid()`. Create the profile row automatically:

```sql
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (id, email, name, auth_provider, external_id, updated_at)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)),
          coalesce(new.raw_app_meta_data->>'provider','supabase'), new.id::text, now())
  on conflict (id) do nothing;
  insert into public.student_profiles (id, user_id, updated_at) values (gen_random_uuid(), new.id, now()) on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
```

## 3. Application code
1. `npm i @supabase/supabase-js @supabase/ssr`.
2. Add `src/lib/auth/supabase-provider.ts` implementing `AuthProvider` (`register` → `supabase.auth.signUp`,
   `verifyCredentials` → `signInWithPassword`, `requestPasswordReset` → `resetPasswordForEmail`, `resetPassword` → `updateUser`).
3. Return it from `getAuthProvider()` when `AUTH_PROVIDER=supabase`.
4. Replace the cookie/JWT session in `src/lib/auth/session.ts` + `src/middleware.ts` with `@supabase/ssr` cookie handling
   (`supabase.auth.getUser()` in `getCurrentUser`). Keep `requireUser` / `requireAdmin` unchanged – every page and route uses those.
5. Role (`STUDENT` / `REVIEWER` / `ADMIN`) stays in `public.users.role`; it is never taken from user-editable JWT metadata.

## 4. Google sign-in
In Supabase: *Authentication → Providers → Google*, paste the Google OAuth client ID/secret, and add the Supabase callback URL
to the Google console. In the UI add a "Continue with Google" button calling `supabase.auth.signInWithOAuth({ provider: "google" })`.
Show the button only when `NEXT_PUBLIC_SUPABASE_URL` is set, so no button ever appears that does nothing.

## 5. Notes
- The Next.js server connects with a privileged role and bypasses RLS; ownership is also enforced in server code (`requireUser`, `where: { userId }`).
  RLS protects direct client access and acts as defence in depth. Never expose the service-role key to the browser.
- Re-run `npm test` against the Supabase-backed database in a throwaway branch/project to confirm the policies behave identically.
