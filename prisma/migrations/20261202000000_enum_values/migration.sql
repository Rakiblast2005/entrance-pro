-- New enum values must be committed before they can be used, so they live in their own migration.
ALTER TYPE "VerificationStatus" ADD VALUE IF NOT EXISTS 'ARCHIVED';
ALTER TYPE "QuestionType" ADD VALUE IF NOT EXISTS 'MULTI_CORRECT';
ALTER TYPE "QuestionType" ADD VALUE IF NOT EXISTS 'INTEGER';
