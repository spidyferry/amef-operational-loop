ALTER TABLE "configuration_item"
  ADD COLUMN IF NOT EXISTS "category" TEXT NOT NULL DEFAULT 'GENERAL',
  ADD COLUMN IF NOT EXISTS "required" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "configuration_version"
  ALTER COLUMN "scope_type" SET DEFAULT 'GLOBAL',
  ALTER COLUMN "scope_id" TYPE TEXT USING "scope_id"::text,
  ADD COLUMN IF NOT EXISTS "environment" TEXT,
  ADD COLUMN IF NOT EXISTS "process" TEXT,
  ADD COLUMN IF NOT EXISTS "purpose" TEXT,
  ADD COLUMN IF NOT EXISTS "source_class" TEXT,
  ADD COLUMN IF NOT EXISTS "validation_state" TEXT NOT NULL DEFAULT 'NOT_VALIDATED',
  ADD COLUMN IF NOT EXISTS "validation_result" JSONB,
  ADD COLUMN IF NOT EXISTS "submitted_at" TIMESTAMPTZ(3),
  ADD COLUMN IF NOT EXISTS "rejected_at" TIMESTAMPTZ(3),
  ADD COLUMN IF NOT EXISTS "rejected_by" UUID,
  ADD COLUMN IF NOT EXISTS "rejection_reason" TEXT,
  ADD COLUMN IF NOT EXISTS "scheduled_at" TIMESTAMPTZ(3),
  ADD COLUMN IF NOT EXISTS "activated_at" TIMESTAMPTZ(3),
  ADD COLUMN IF NOT EXISTS "superseded_at" TIMESTAMPTZ(3),
  ADD COLUMN IF NOT EXISTS "rolled_back_at" TIMESTAMPTZ(3),
  ADD COLUMN IF NOT EXISTS "retired_at" TIMESTAMPTZ(3),
  ADD COLUMN IF NOT EXISTS "created_by" UUID;

UPDATE "configuration_version" SET "scope_type" = upper("scope_type");

ALTER TABLE "configuration_bundle"
  ADD COLUMN IF NOT EXISTS "target_scope_type" TEXT NOT NULL DEFAULT 'GLOBAL',
  ADD COLUMN IF NOT EXISTS "target_scope_id" TEXT,
  ADD COLUMN IF NOT EXISTS "process" TEXT,
  ADD COLUMN IF NOT EXISTS "purpose" TEXT,
  ADD COLUMN IF NOT EXISTS "reference_time" TIMESTAMPTZ(3) NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS "environment" TEXT NOT NULL DEFAULT 'development',
  ADD COLUMN IF NOT EXISTS "resolution_order" JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS "content_hash" TEXT;
UPDATE "configuration_bundle" SET "content_hash" = md5("id"::text) WHERE "content_hash" IS NULL;
ALTER TABLE "configuration_bundle" ALTER COLUMN "content_hash" SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "configuration_bundle_content_hash_key" ON "configuration_bundle"("content_hash");
ALTER TABLE "configuration_bundle" ALTER COLUMN "frozen_at" SET DEFAULT now();
UPDATE "configuration_bundle" SET "frozen_at" = now() WHERE "frozen_at" IS NULL;
ALTER TABLE "configuration_bundle" ALTER COLUMN "frozen_at" SET NOT NULL;

ALTER TABLE "configuration_bundle_entry"
  ADD COLUMN IF NOT EXISTS "item_key" TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS "scope_type" TEXT NOT NULL DEFAULT 'GLOBAL',
  ADD COLUMN IF NOT EXISTS "precedence" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "resolution_reason" TEXT NOT NULL DEFAULT 'legacy bundle entry',
  ADD COLUMN IF NOT EXISTS "effective_from" TIMESTAMPTZ(3) NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS "effective_until" TIMESTAMPTZ(3),
  ADD COLUMN IF NOT EXISTS "value_snapshot" JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE "configuration_version" ADD CONSTRAINT "configuration_version_effective_interval_check"
  CHECK ("effective_until" IS NULL OR "effective_until" > "effective_from");
ALTER TABLE "configuration_version" ADD CONSTRAINT "configuration_version_status_check"
  CHECK ("status" IN ('DRAFT','UNDER_REVIEW','APPROVED','SCHEDULED','ACTIVE','SUPERSEDED','ROLLED_BACK','RETIRED','REJECTED'));
ALTER TABLE "configuration_version" ADD CONSTRAINT "configuration_version_scope_check"
  CHECK ("scope_type" IN ('GLOBAL','TENANT','ENVIRONMENT','FACILITY','ZONE','PROCESS','PURPOSE','SOURCE_CLASS'));
