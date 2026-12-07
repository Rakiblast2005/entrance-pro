# ENTRANCE PRO – India's AI-powered engineering entrance examination preparation and admission guidance platform

> **Honest status:** this is an early build. Working today: accounts, dashboard, a **nationwide exam catalogue** (35 entries), Explore Exams,
> Compare Exams, per-exam pages with verification labels, multi-exam enrolment, bookmarks, and the **AME → AEEE correction**.
> **Not built yet:** syllabus tracker, question bank, mock-test engine, analysis, AI tutor, update monitoring, admin dashboard,
> TNEA/JoSAA tools, college explorer. See `IMPLEMENTATION_STATUS.md` for the exact state and next step.

## Data policy (read this)
- Every record carries a verification status: **Officially Verified / Pending Verification / Sample Data / Archived**.
- Only facts read from an **official page** are marked verified, each with a source URL and date. Today that is: AEEE (name, application opening,
  exam window, CBT mode, CSAP, the 8 campuses), PESSAT's discontinuation (pes.edu).
- Everything else in the catalogue is an **unverified** entry: no dates, fees, eligibility or patterns are invented. Existing SRMJEEE/VITEEE/SNUCEE
  patterns are **SAMPLE** data and labelled so. Dates reported only by third-party sites (e.g. SNUCEE) are stored as *unverified*.
- Verification workflow for now: `docs/VERIFYING_DATA.md` (the admin UI is Phase 10).

## What changed in this release
- **AME → AEEE.** "AME" was wrongly built as *Aircraft Maintenance Engineering*. It is **AEEE – Amrita Entrance Examination – Engineering**
  (Amrita Vishwa Vidyapeetham). The two placeholder AME exams and institutions are **archived (not deleted)**; students' enrolments in them are
  archived (not converted); affected students get an in-app notice and can add AEEE themselves. "AME" now resolves as a legacy alias to AEEE.
- **SNUEEE → SNUCEE.** The Shiv Nadar University Chennai exam is *SNUCEE* per the university's brochure; old slug/aliases redirect.
- **PESSAT** is recorded as *discontinued* for B.Tech (PES admits via KCET / JEE Main).
- Configuration-driven catalogue: categories (national / state / private / admission process), lifecycle (active, upcoming, unverified, discontinued, archived),
  aliases, key dates (with sources), generic facts, campuses, programmes, versioned patterns, partially-verified patterns (unknown marks stay `null`).

## Windows PowerShell – first install
Requirements: Node.js ≥ 20.9 and PostgreSQL 16 (no Docker). Create the database/user once, then:
```powershell
npm install
Copy-Item .env.example .env        # then edit: DATABASE_URL (port 5433), AUTH_SECRET
npm run db:setup                   # migrate + RLS shim + RLS policies + seed
npm run dev                        # http://localhost:3000
```
Example `DATABASE_URL`: `postgresql://entrance:<password>@localhost:5433/entrance_pro?schema=public`

## Windows PowerShell – UPDATE an existing install (keeps your database, accounts, .env and AUTH_SECRET)
1. Stop the dev server (Ctrl+C). **Back up the database first:**
   ```powershell
   & "C:\Program Files\PostgreSQL\16\bin\pg_dump.exe" -U entrance -h localhost -p 5433 -Fc -f backup-before-aeee.dump entrance_pro
   ```
2. In the project folder, extract the overlay ZIP **over** the project (it contains no `.env`, so your `.env` is untouched):
   ```powershell
   Expand-Archive -Path .\entrance-pro-update-1.zip -DestinationPath . -Force
   ```
3. Install, migrate, re-apply policies, seed, verify:
   ```powershell
   npm install
   npm run db:update          # = db:migrate + db:rls + db:seed   (existing migrations are never re-run or overwritten)
   npm run typecheck; npm run lint; npm test; npm run build
   npm run dev
   ```
- `npm run db:migrate` applies only the 2 new migrations (`20261202000000_enum_values`, `20261202000100_nationwide_catalogue`). It archives AME data safely.
- `npm run db:rls` re-applies the RLS policies (needs to be the table owner – your `entrance` user is). **No superuser needed.** If you ever see
  `must be owner`, run it as an admin once: `psql -U postgres -p 5433 -d entrance_pro -f supabase/policies/rls.sql`.
- The one-time role/`auth.uid()` shim (`supabase/local/auth_shim.sql`) needs CREATEROLE and was already applied in your setup. If a fresh database needs it,
  an administrator runs it once: `psql -U postgres -p 5433 -d entrance_pro -f supabase\local\auth_shim.sql`. The app user is never given superuser rights.
- Seed is idempotent: run `npm run db:seed` as often as you like; nothing is duplicated and existing data/passwords are not reset.

## Commands
| Command | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | development / production build / production server (don't run dev and build/start together) |
| `npm run typecheck` · `npm run lint` · `npm test` | TypeScript · ESLint (zero warnings) · unit + database tests |
| `npm run db:migrate` | apply new migrations (Prisma-compatible history table; works without Prisma's engine download) |
| `npm run db:migrate:prisma` | same via the official `prisma migrate deploy` |
| `npm run db:rls` · `db:rls:shim` | RLS policies (owner) · local `auth.uid()`/roles shim (admin-only privileges) |
| `npm run db:seed` · `db:update` · `db:setup` | idempotent catalogue seed · update an install · first install |

## Architecture notes
- **Catalogue tables:** `examinations` (category, lifecycle, status, authority, aliases, sources), `exam_aliases`, `exam_key_dates`, `exam_facts`, `exam_patterns` (versioned by year, `marks` nullable when unverified),
  `exam_sections` (optional sections, partial-marking JSON), `campuses`, `programmes`, `campus_programmes` (per-campus, per-year – campuses are never assumed identical), `bookmarked_exams`.
- **Attempts keep their pattern:** `student_attempts.pattern_id` + `pattern_version`; a new pattern version never overwrites history (tested).
- **Security:** same-origin checks, rate limits, zod validation, bcrypt, hashed one-time reset tokens, RLS defence-in-depth (students can read the catalogue but never modify dates/facts/exams; bookmarks private).
- **Prisma:** Rust-free client + `pg` adapter (no native engine at runtime).

## Testing (what the suite covers)
`npm test` → 46 tests: AME correction & archive migration behaviour, AEEE configuration, alias/redirect resolution, catalogue completeness & honesty invariants
(VERIFIED ⇒ sourced; unverified ⇒ no invented dates; no ACTIVE exam unverified), explore & compare, multi-exam enrolment, pattern-version retention, 15 RLS behaviours,
repo scan for stray AME/aircraft references. Tests run in rolled-back transactions (one test creates and deletes a throw-away user).

## Known limitations
See `IMPLEMENTATION_STATUS.md` → "Known limitations".
