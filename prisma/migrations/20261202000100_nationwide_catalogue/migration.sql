-- ENTRANCE PRO – nationwide catalogue + AME→AEEE correction.
-- Incremental and data-preserving: nothing is dropped except the obsolete ExamKind column/type
-- (its only distinguishing value was the mistaken AME marker). Re-running is prevented by Prisma's migration history.

-- ───────── new enums ─────────
CREATE TYPE "ExamCategory" AS ENUM ('NATIONAL', 'STATE', 'PRIVATE_UNIVERSITY', 'ADMISSION_PROCESS');
CREATE TYPE "ExamLifecycle" AS ENUM ('ACTIVE', 'UPCOMING', 'UNVERIFIED', 'DISCONTINUED', 'ARCHIVED');
CREATE TYPE "KeyDateKind" AS ENUM ('APPLICATION_OPEN', 'APPLICATION_CLOSE', 'EXAM_WINDOW', 'EXAM_DATE', 'SLOT_BOOKING', 'ADMIT_CARD', 'RESULT', 'COUNSELLING', 'OTHER');
CREATE TYPE "AliasKind" AS ENUM ('ABBREVIATION', 'FORMER_NAME', 'ALTERNATE_SPELLING', 'INCORRECT_LEGACY');

-- ───────── altered tables ─────────
ALTER TABLE "universities"
  ADD COLUMN "state" TEXT,
  ADD COLUMN "city" TEXT,
  ADD COLUMN "archived_at" TIMESTAMP(3),
  ADD COLUMN "archive_reason" TEXT;

ALTER TABLE "examinations" ALTER COLUMN "university_id" DROP NOT NULL;
ALTER TABLE "examinations"
  ADD COLUMN "full_name" TEXT,
  ADD COLUMN "category" "ExamCategory" NOT NULL DEFAULT 'PRIVATE_UNIVERSITY',
  ADD COLUMN "lifecycle" "ExamLifecycle" NOT NULL DEFAULT 'UNVERIFIED',
  ADD COLUMN "conducting_authority" TEXT,
  ADD COLUMN "state" TEXT,
  ADD COLUMN "notes" TEXT,
  ADD COLUMN "academic_year" TEXT,
  ADD COLUMN "mode" TEXT,
  ADD COLUMN "official_website" TEXT,
  ADD COLUMN "admission_website" TEXT,
  ADD COLUMN "archived_at" TIMESTAMP(3),
  ADD COLUMN "archive_reason" TEXT,
  ADD COLUMN "replaced_by_id" UUID;

ALTER TABLE "exam_patterns" ALTER COLUMN "total_marks" DROP NOT NULL;
ALTER TABLE "exam_patterns" ADD COLUMN "academic_year" TEXT;

ALTER TABLE "exam_sections" ALTER COLUMN "marks_per_question" DROP NOT NULL;
ALTER TABLE "exam_sections"
  ADD COLUMN "is_optional" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "optional_max_attempts" INTEGER,
  ADD COLUMN "partial_marking" JSONB;

ALTER TABLE "student_attempts"
  ADD COLUMN "pattern_id" UUID,
  ADD COLUMN "pattern_version" INTEGER;

ALTER TABLE "student_exams"
  ADD COLUMN "archived_at" TIMESTAMP(3),
  ADD COLUMN "archive_reason" TEXT,
  ADD COLUMN "notice_ack_at" TIMESTAMP(3);

ALTER TABLE "monitor_sources"
  ADD COLUMN "authority" TEXT,
  ADD COLUMN "status" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
  ADD COLUMN "verified_at" TIMESTAMP(3),
  ADD COLUMN "notes" TEXT;

-- ───────── new tables ─────────
CREATE TABLE "exam_aliases" (
    "id" UUID NOT NULL,
    "examination_id" UUID NOT NULL,
    "alias" TEXT NOT NULL,
    "alias_key" TEXT NOT NULL,
    "kind" "AliasKind" NOT NULL DEFAULT 'ABBREVIATION',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "exam_aliases_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "exam_key_dates" (
    "id" UUID NOT NULL,
    "examination_id" UUID NOT NULL,
    "academic_year" TEXT NOT NULL,
    "kind" "KeyDateKind" NOT NULL,
    "label" TEXT,
    "starts_on" DATE,
    "ends_on" DATE,
    "status" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
    "source_url" TEXT,
    "source_authority" TEXT,
    "verified_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "exam_key_dates_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "exam_facts" (
    "id" UUID NOT NULL,
    "examination_id" UUID NOT NULL,
    "academic_year" TEXT NOT NULL DEFAULT '',
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "status" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
    "source_url" TEXT,
    "source_authority" TEXT,
    "verified_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "exam_facts_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "campuses" (
    "id" UUID NOT NULL,
    "university_id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "city" TEXT,
    "state" TEXT,
    "status" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
    "source_url" TEXT,
    "verified_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "campuses_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "programmes" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "degree" TEXT NOT NULL DEFAULT 'B.Tech',
    "code" TEXT,
    CONSTRAINT "programmes_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "campus_programmes" (
    "id" UUID NOT NULL,
    "campus_id" UUID NOT NULL,
    "programme_id" UUID NOT NULL,
    "academic_year" TEXT NOT NULL,
    "status" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
    "source_url" TEXT,
    "verified_at" TIMESTAMP(3),
    CONSTRAINT "campus_programmes_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "bookmarked_exams" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "examination_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "bookmarked_exams_pkey" PRIMARY KEY ("id")
);

-- ───────── DATA MIGRATION: AME → AEEE correction (preserves every row) ─────────
-- 1) Archive the mistaken "Aircraft Maintenance Engineering" placeholder exams and their institutions.
UPDATE "examinations"
   SET "lifecycle" = 'ARCHIVED', "status" = 'ARCHIVED', "is_active" = false, "archived_at" = now(),
       "archive_reason" = 'Created in error: "AME" was misinterpreted as Aircraft Maintenance Engineering. The intended examination is AEEE (Amrita Entrance Examination – Engineering).'
 WHERE "slug" IN ('ame-sample-a', 'ame-sample-b') AND "archived_at" IS NULL;

UPDATE "universities"
   SET "status" = 'ARCHIVED', "archived_at" = now(),
       "archive_reason" = 'Placeholder institution created in error (AME misinterpretation). Archived, not deleted.'
 WHERE "slug" IN ('sample-ame-a', 'sample-ame-b') AND "archived_at" IS NULL;

-- 2) Archive (do NOT convert) student enrolments in those placeholders. Nothing is moved to AEEE automatically.
UPDATE "student_exams" se
   SET "archived_at" = now(), "is_primary" = false,
       "archive_reason" = 'Placeholder exam archived (AME misinterpretation). Please choose AEEE yourself if you are preparing for it.'
  FROM "examinations" e
 WHERE se."examination_id" = e."id" AND e."slug" IN ('ame-sample-a', 'ame-sample-b') AND se."archived_at" IS NULL;

-- 3) Make sure affected students still have a primary exam among their remaining active enrolments.
UPDATE "student_exams" se SET "is_primary" = true
 WHERE se."archived_at" IS NULL
   AND se."id" = (SELECT s2."id" FROM "student_exams" s2 WHERE s2."user_id" = se."user_id" AND s2."archived_at" IS NULL ORDER BY s2."created_at" ASC LIMIT 1)
   AND NOT EXISTS (SELECT 1 FROM "student_exams" s3 WHERE s3."user_id" = se."user_id" AND s3."archived_at" IS NULL AND s3."is_primary")
   AND EXISTS (SELECT 1 FROM "student_exams" s4 WHERE s4."user_id" = se."user_id" AND s4."archived_at" IS NOT NULL);

-- 4) Tell affected students (in-app notification; deduplicated).
INSERT INTO "notifications" ("id", "user_id", "title", "body", "link", "created_at")
SELECT gen_random_uuid(), x."user_id",
       'A placeholder exam in your account was archived',
       'ENTRANCE PRO mistakenly listed "AME" as Aircraft Maintenance Engineering. It has been archived and none of your data was moved. If you are preparing for AEEE (Amrita Entrance Examination – Engineering), you can add it from Explore Exams.',
       '/explore?q=AEEE', now()
  FROM (SELECT DISTINCT se."user_id" FROM "student_exams" se WHERE se."archived_at" IS NOT NULL AND se."archive_reason" LIKE 'Placeholder exam archived (AME%') x
 WHERE NOT EXISTS (SELECT 1 FROM "notifications" n WHERE n."user_id" = x."user_id" AND n."title" = 'A placeholder exam in your account was archived');

-- 5) Correct the Shiv Nadar entry: the Chennai campus exam is SNUCEE (per the university's admissions brochure), not "SNUEEE".
UPDATE "universities"
   SET "slug" = 'snu-chennai', "name" = 'Shiv Nadar University Chennai', "short_name" = 'SNU Chennai',
       "official_url" = 'https://snuchennai.edu.in', "city" = 'Chennai', "state" = 'Tamil Nadu', "status" = 'PENDING', "verified_at" = NULL
 WHERE "slug" = 'snu';

UPDATE "examinations"
   SET "slug" = 'snucee', "code" = 'SNUCEE', "name" = 'Shiv Nadar University Chennai Entrance Examination',
       "full_name" = 'Shiv Nadar University Chennai Entrance Examination',
       "description" = 'University-level entrance examination for admission to Shiv Nadar University Chennai.'
 WHERE "slug" = 'snueee';

INSERT INTO "exam_aliases" ("id", "examination_id", "alias", "alias_key", "kind")
SELECT gen_random_uuid(), e."id", a.alias, lower(a.alias), 'FORMER_NAME'::"AliasKind"
  FROM "examinations" e CROSS JOIN (VALUES ('SNUEEE'), ('SNUEE')) AS a(alias)
 WHERE e."slug" = 'snucee'
ON CONFLICT DO NOTHING;

-- 6) Backfill category / lifecycle for the three existing real exams.
UPDATE "examinations" SET "category" = 'PRIVATE_UNIVERSITY', "lifecycle" = 'UNVERIFIED'
 WHERE "slug" IN ('srmjeee', 'viteee', 'snucee');

-- ───────── drop the obsolete ExamKind column (no data loss beyond the AME marker) ─────────
ALTER TABLE "examinations" DROP COLUMN "kind";
DROP TYPE "ExamKind";

-- ───────── indexes ─────────
CREATE UNIQUE INDEX "exam_aliases_alias_key_key" ON "exam_aliases"("alias_key");
CREATE INDEX "exam_aliases_examination_id_idx" ON "exam_aliases"("examination_id");
CREATE INDEX "exam_key_dates_examination_id_academic_year_idx" ON "exam_key_dates"("examination_id", "academic_year");
CREATE UNIQUE INDEX "exam_facts_examination_id_academic_year_key_key" ON "exam_facts"("examination_id", "academic_year", "key");
CREATE UNIQUE INDEX "campuses_university_id_slug_key" ON "campuses"("university_id", "slug");
CREATE UNIQUE INDEX "programmes_slug_key" ON "programmes"("slug");
CREATE UNIQUE INDEX "campus_programmes_campus_id_programme_id_academic_year_key" ON "campus_programmes"("campus_id", "programme_id", "academic_year");
CREATE UNIQUE INDEX "bookmarked_exams_user_id_examination_id_key" ON "bookmarked_exams"("user_id", "examination_id");
CREATE INDEX "examinations_category_lifecycle_idx" ON "examinations"("category", "lifecycle");
CREATE INDEX "examinations_state_idx" ON "examinations"("state");

-- ───────── foreign keys ─────────
ALTER TABLE "examinations" DROP CONSTRAINT "examinations_university_id_fkey";
ALTER TABLE "examinations" ADD CONSTRAINT "examinations_university_id_fkey" FOREIGN KEY ("university_id") REFERENCES "universities"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "examinations" ADD CONSTRAINT "examinations_replaced_by_id_fkey" FOREIGN KEY ("replaced_by_id") REFERENCES "examinations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "student_attempts" ADD CONSTRAINT "student_attempts_pattern_id_fkey" FOREIGN KEY ("pattern_id") REFERENCES "exam_patterns"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "exam_aliases" ADD CONSTRAINT "exam_aliases_examination_id_fkey" FOREIGN KEY ("examination_id") REFERENCES "examinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "exam_key_dates" ADD CONSTRAINT "exam_key_dates_examination_id_fkey" FOREIGN KEY ("examination_id") REFERENCES "examinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "exam_facts" ADD CONSTRAINT "exam_facts_examination_id_fkey" FOREIGN KEY ("examination_id") REFERENCES "examinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "campuses" ADD CONSTRAINT "campuses_university_id_fkey" FOREIGN KEY ("university_id") REFERENCES "universities"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "campus_programmes" ADD CONSTRAINT "campus_programmes_campus_id_fkey" FOREIGN KEY ("campus_id") REFERENCES "campuses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "campus_programmes" ADD CONSTRAINT "campus_programmes_programme_id_fkey" FOREIGN KEY ("programme_id") REFERENCES "programmes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "bookmarked_exams" ADD CONSTRAINT "bookmarked_exams_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "bookmarked_exams" ADD CONSTRAINT "bookmarked_exams_examination_id_fkey" FOREIGN KEY ("examination_id") REFERENCES "examinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
