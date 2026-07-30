CREATE TABLE "reasoning_official_outcome" (
  "id" UUID PRIMARY KEY,
  "episode_id" UUID NOT NULL UNIQUE REFERENCES "reasoning_episode"("id"),
  "outcome_type" TEXT NOT NULL CHECK ("outcome_type" IN ('ESTIMATE','SAFE_ABSTENTION')),
  "produced_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "integrity_hash" TEXT NOT NULL
);
CREATE TABLE "estimate" (
  "id" UUID PRIMARY KEY,
  "official_outcome_id" UUID NOT NULL UNIQUE REFERENCES "reasoning_official_outcome"("id"),
  "reasoning_episode_id" UUID NOT NULL UNIQUE REFERENCES "reasoning_episode"("id"),
  "tenant_id" UUID NOT NULL REFERENCES "tenant"("id"),
  "facility_id" UUID,
  "zone_id" UUID,
  "zone_version_id" UUID,
  "reference_time" TIMESTAMPTZ(3) NOT NULL,
  "candidate_state" TEXT NOT NULL CHECK ("candidate_state" IN ('S1','S2','S3','S4')),
  "occupancy_ratio" DECIMAL(14,8),
  "candidate_state_support" JSONB NOT NULL,
  "top_state_support" DECIMAL(12,8) NOT NULL,
  "support_margin" DECIMAL(12,8) NOT NULL,
  "normalized_entropy" DECIMAL(12,8) NOT NULL,
  "total_effective_contribution" DECIMAL(14,8) NOT NULL,
  "information_group_count" INTEGER NOT NULL,
  "confidence_category" TEXT NOT NULL,
  "confidence_score" DECIMAL(12,8) NOT NULL,
  "confidence_components" JSONB NOT NULL,
  "reasons" TEXT[] NOT NULL,
  "limitations" TEXT[] NOT NULL,
  "configuration_bundle_id" UUID NOT NULL REFERENCES "configuration_bundle"("id"),
  "method_versions" JSONB NOT NULL,
  "knowledge_usage_references" JSONB NOT NULL,
  "produced_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "integrity_hash" TEXT NOT NULL,
  "lifecycle" TEXT NOT NULL DEFAULT 'ACTIVE'
);
CREATE TABLE "safe_abstention" (
  "id" UUID PRIMARY KEY,
  "official_outcome_id" UUID NOT NULL UNIQUE REFERENCES "reasoning_official_outcome"("id"),
  "reasoning_episode_id" UUID NOT NULL UNIQUE REFERENCES "reasoning_episode"("id"),
  "tenant_id" UUID NOT NULL REFERENCES "tenant"("id"),
  "facility_id" UUID,
  "zone_id" UUID,
  "zone_version_id" UUID,
  "reference_time" TIMESTAMPTZ(3) NOT NULL,
  "insufficiency_reasons" TEXT[] NOT NULL,
  "supporting_diagnostics" JSONB NOT NULL,
  "configuration_bundle_id" UUID NOT NULL REFERENCES "configuration_bundle"("id"),
  "produced_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "integrity_hash" TEXT NOT NULL,
  "lifecycle" TEXT NOT NULL DEFAULT 'ACTIVE'
);
CREATE INDEX "estimate_tenant_reference_id_idx" ON "estimate"("tenant_id","reference_time","id");
CREATE INDEX "estimate_zone_reference_idx" ON "estimate"("zone_id","reference_time");
CREATE INDEX "safe_abstention_tenant_reference_id_idx" ON "safe_abstention"("tenant_id","reference_time","id");
CREATE INDEX "safe_abstention_zone_reference_idx" ON "safe_abstention"("zone_id","reference_time");

CREATE OR REPLACE FUNCTION prevent_official_outcome_mutation() RETURNS trigger AS $$
BEGIN RAISE EXCEPTION 'Official Reasoning outcomes are immutable'; END; $$ LANGUAGE plpgsql;
CREATE TRIGGER reasoning_outcome_immutable BEFORE UPDATE OR DELETE ON "reasoning_official_outcome" FOR EACH ROW EXECUTE FUNCTION prevent_official_outcome_mutation();
CREATE TRIGGER estimate_immutable BEFORE UPDATE OR DELETE ON "estimate" FOR EACH ROW EXECUTE FUNCTION prevent_official_outcome_mutation();
CREATE TRIGGER safe_abstention_immutable BEFORE UPDATE OR DELETE ON "safe_abstention" FOR EACH ROW EXECUTE FUNCTION prevent_official_outcome_mutation();

CREATE OR REPLACE FUNCTION validate_outcome_child_type() RETURNS trigger AS $$
DECLARE expected TEXT;
BEGIN
 SELECT outcome_type INTO expected FROM reasoning_official_outcome WHERE id=NEW.official_outcome_id;
 IF TG_TABLE_NAME='estimate' AND expected <> 'ESTIMATE' THEN RAISE EXCEPTION 'Outcome type mismatch'; END IF;
 IF TG_TABLE_NAME='safe_abstention' AND expected <> 'SAFE_ABSTENTION' THEN RAISE EXCEPTION 'Outcome type mismatch'; END IF;
 RETURN NEW;
END; $$ LANGUAGE plpgsql;
CREATE TRIGGER estimate_type_guard BEFORE INSERT ON "estimate" FOR EACH ROW EXECUTE FUNCTION validate_outcome_child_type();
CREATE TRIGGER safe_abstention_type_guard BEFORE INSERT ON "safe_abstention" FOR EACH ROW EXECUTE FUNCTION validate_outcome_child_type();
