# Verifying catalogue data (interim workflow – until the admin dashboard exists)

The admin catalogue editor is **not built yet** (Phase 10). Until then, verify an exam by editing `prisma/seed/seed.ts`
(preferred – it is idempotent and reviewable in Git) or by running SQL. Rules:

1. Open the **official** page of the conducting authority / university. Do not use coaching or news sites as the source.
2. Copy the exact URL of the page you read into `source_url`.
3. Only then set `status = 'VERIFIED'` and `verified_at` to the date you read it.
4. If the page is ambiguous or mixes years, keep `PENDING` and say why in `notes`.

## Examples (psql / pgAdmin, database `entrance_pro`, port 5433)

```sql
-- add a verified key date
INSERT INTO exam_key_dates (id, examination_id, academic_year, kind, label, starts_on, ends_on, status, source_url, source_authority, verified_at)
SELECT gen_random_uuid(), id, '2027', 'APPLICATION_CLOSE', 'Last date to apply', DATE '2027-03-31', NULL,
       'VERIFIED', 'https://<official-page>', '<authority name>', now()
  FROM examinations WHERE slug = 'aeee';

-- mark a whole record verified once every field has been checked against the official source
UPDATE examinations
   SET status = 'VERIFIED', lifecycle = 'ACTIVE', source_url = 'https://<official-page>', official_website = 'https://<official-site>', verified_at = now()
 WHERE slug = 'jee-main';

-- record a fact (eligibility, fees, counselling …)
INSERT INTO exam_facts (id, examination_id, academic_year, key, value, status, source_url, source_authority, verified_at, updated_at)
SELECT gen_random_uuid(), id, '2027', 'application_fee', '<exact text from the notification>', 'VERIFIED', 'https://<official-page>', '<authority>', now(), now()
  FROM examinations WHERE slug = 'aeee'
ON CONFLICT (examination_id, academic_year, key) DO UPDATE SET value = EXCLUDED.value, status = EXCLUDED.status, source_url = EXCLUDED.source_url, verified_at = EXCLUDED.verified_at, updated_at = now();
```

## New academic year / pattern change
Never edit the old pattern. Insert a new `exam_patterns` row with `version + 1`, set the previous row's `is_current = false`, add its `exam_sections`.
Attempts keep `pattern_id` / `pattern_version`, so historical results stay interpretable.

## Safety net
`npm test` fails if a `VERIFIED` record, date or fact lacks a source URL or verification time, if an unverified exam carries a verified date,
or if an `ACTIVE`/`UPCOMING` exam is not verified.
