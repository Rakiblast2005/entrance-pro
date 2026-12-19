CREATE TABLE IF NOT EXISTS "study_activity" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "day" DATE NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "study_activity_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "study_activity_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "study_activity_user_id_day_key" ON "study_activity"("user_id", "day");
ALTER TABLE "study_activity" ENABLE ROW LEVEL SECURITY;
