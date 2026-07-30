CREATE TABLE "sufficiency_result" (
 "id" UUID PRIMARY KEY, "episode_id" UUID NOT NULL UNIQUE REFERENCES "reasoning_episode"("id"),
 "outcome" TEXT NOT NULL, "assessment_path" TEXT NOT NULL, "total_contribution" DECIMAL(12,8) NOT NULL,
 "effective_group_count" INTEGER NOT NULL, "top_state_support" DECIMAL(12,8), "support_margin" DECIMAL(12,8),
 "normalized_entropy" DECIMAL(12,8), "adequate_zone_coverage" BOOLEAN NOT NULL,
 "hard_fail" BOOLEAN NOT NULL, "limitations" TEXT[] NOT NULL, "method_version" TEXT NOT NULL,
 "assessed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "integrity_hash" TEXT NOT NULL
);
CREATE INDEX "sufficiency_result_outcome_assessed_at_idx" ON "sufficiency_result"("outcome","assessed_at");
CREATE TABLE "sufficiency_criterion_result" (
 "id" UUID PRIMARY KEY, "result_id" UUID NOT NULL REFERENCES "sufficiency_result"("id"), "criterion_code" TEXT NOT NULL,
 "threshold" JSONB, "actual_value" JSONB, "passed" BOOLEAN NOT NULL, "hard_fail" BOOLEAN NOT NULL DEFAULT false,
 "reason_code" TEXT, "configuration_item_key" TEXT, "configuration_version_id" UUID, "configuration_snapshot" JSONB,
 UNIQUE("result_id","criterion_code")
);
CREATE TABLE "sufficiency_reason" ("id" UUID PRIMARY KEY,"result_id" UUID NOT NULL REFERENCES "sufficiency_result"("id"),"code" TEXT NOT NULL,"details" JSONB);
CREATE INDEX "sufficiency_reason_result_id_code_idx" ON "sufficiency_reason"("result_id","code");
CREATE TABLE "single_source_fallback_assessment" (
 "id" UUID PRIMARY KEY,"result_id" UUID NOT NULL UNIQUE REFERENCES "sufficiency_result"("id"),"permitted" BOOLEAN NOT NULL,
 "passed" BOOLEAN NOT NULL,"producer_class" TEXT,"age_seconds" DECIMAL(12,3),"contextual_reliability" DECIMAL(12,8),
 "top_state_support" DECIMAL(12,8),"normalized_entropy" DECIMAL(12,8),"full_zone_coverage" BOOLEAN NOT NULL DEFAULT false,
 "severe_conflict_absent" BOOLEAN NOT NULL DEFAULT false,"integrity_anomaly_absent" BOOLEAN NOT NULL DEFAULT false,"reasons" TEXT[] NOT NULL
);
CREATE TABLE "sufficiency_technical_failure" ("id" UUID PRIMARY KEY,"result_id" UUID NOT NULL UNIQUE REFERENCES "sufficiency_result"("id"),"code" TEXT NOT NULL,"message" TEXT NOT NULL,"details" JSONB,"occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);

CREATE OR REPLACE FUNCTION reject_sufficiency_mutation() RETURNS trigger AS $$ BEGIN RAISE EXCEPTION 'Sufficiency records are immutable'; END; $$ LANGUAGE plpgsql;
CREATE TRIGGER sufficiency_result_immutable BEFORE UPDATE OR DELETE ON "sufficiency_result" FOR EACH ROW EXECUTE FUNCTION reject_sufficiency_mutation();
CREATE TRIGGER sufficiency_criterion_immutable BEFORE UPDATE OR DELETE ON "sufficiency_criterion_result" FOR EACH ROW EXECUTE FUNCTION reject_sufficiency_mutation();
CREATE TRIGGER sufficiency_reason_immutable BEFORE UPDATE OR DELETE ON "sufficiency_reason" FOR EACH ROW EXECUTE FUNCTION reject_sufficiency_mutation();
