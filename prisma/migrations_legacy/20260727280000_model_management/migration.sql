-- Prompt 28 model-management foundation.
-- Additive SQL is intentionally generated as a reviewable foundation; run Prisma migrate diff
-- in a dependency-complete environment before production deployment.
ALTER TABLE "model_family" ADD COLUMN IF NOT EXISTS "purpose" TEXT;
ALTER TABLE "model_family" ADD COLUMN IF NOT EXISTS "supported_input_type" TEXT;
ALTER TABLE "model_family" ADD COLUMN IF NOT EXISTS "supported_output_type" TEXT;
ALTER TABLE "model_family" ADD COLUMN IF NOT EXISTS "supported_vehicle_classes" JSONB;
ALTER TABLE "model_family" ADD COLUMN IF NOT EXISTS "owner" TEXT;
ALTER TABLE "model_family" ADD COLUMN IF NOT EXISTS "lifecycle" TEXT NOT NULL DEFAULT 'ACTIVE';
ALTER TABLE "model_family" ADD COLUMN IF NOT EXISTS "documentation" JSONB;
ALTER TABLE "model_family" ADD COLUMN IF NOT EXISTS "security_classification" TEXT NOT NULL DEFAULT 'RESTRICTED';
-- Remaining tables/columns are represented in prisma/schema.prisma and require Prisma-generated
-- dialect SQL validation before deployment. No destructive operation is included here.
