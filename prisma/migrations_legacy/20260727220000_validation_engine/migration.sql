CREATE TABLE "validation_reference_assignment" (
 "id" UUID PRIMARY KEY, "tenant_id" UUID NOT NULL, "reference_evidence_id" UUID NOT NULL REFERENCES "evidence"("id"),
 "target_type" TEXT NOT NULL, "target_id" UUID NOT NULL, "role" TEXT NOT NULL, "purpose" TEXT NOT NULL,
 "scope" JSONB NOT NULL, "assigned_by" UUID NOT NULL, "assigned_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "eligibility_basis" JSONB NOT NULL, "limitations" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
 UNIQUE("reference_evidence_id","target_type","target_id","purpose")
);
CREATE INDEX "validation_reference_assignment_tenant_target_idx" ON "validation_reference_assignment"("tenant_id","target_type","target_id");
CREATE TABLE "validation_comparison" (
 "id" UUID PRIMARY KEY, "tenant_id" UUID NOT NULL, "assignment_id" UUID NOT NULL REFERENCES "validation_reference_assignment"("id"),
 "target_type" TEXT NOT NULL, "target_id" UUID NOT NULL, "target_estimate_id" UUID REFERENCES "estimate"("id"),
 "target_safe_abstention_id" UUID REFERENCES "safe_abstention"("id"), "target_evidence_id" UUID REFERENCES "evidence"("id"),
 "target_projection_id" UUID REFERENCES "current_status_projection"("id"), "method_version" TEXT NOT NULL,
 "configuration_snapshot" JSONB NOT NULL, "created_by" UUID NOT NULL, "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "completed_at" TIMESTAMPTZ(3)
);
CREATE INDEX "validation_comparison_tenant_target_idx" ON "validation_comparison"("tenant_id","target_type","target_id");
CREATE TABLE "validation_comparability_assessment" ("id" UUID PRIMARY KEY,"comparison_id" UUID UNIQUE NOT NULL REFERENCES "validation_comparison"("id"),"outcome" TEXT NOT NULL,"dimensions" JSONB NOT NULL,"time_difference_seconds" DECIMAL(14,3),"coverage_assessment" JSONB,"limitations" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],"assessed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE "validation_independence_assessment" ("id" UUID PRIMARY KEY,"comparison_id" UUID UNIQUE NOT NULL REFERENCES "validation_comparison"("id"),"classification" TEXT NOT NULL,"confidence" DECIMAL(6,5) NOT NULL,"dimensions" JSONB NOT NULL,"same_artifact" BOOLEAN NOT NULL DEFAULT FALSE,"same_camera" BOOLEAN NOT NULL DEFAULT FALSE,"estimate_exposure" BOOLEAN NOT NULL DEFAULT FALSE,"task_blindness" TEXT,"limitations" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],"assessed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE "validation_blindness_assessment" ("id" UUID PRIMARY KEY,"comparison_id" UUID UNIQUE NOT NULL REFERENCES "validation_comparison"("id"),"blindness" TEXT NOT NULL,"exposure_details" JSONB NOT NULL,"limitation_codes" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],"assessed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE "validation_record" ("id" UUID PRIMARY KEY,"comparison_id" UUID UNIQUE NOT NULL REFERENCES "validation_comparison"("id"),"outcome" TEXT NOT NULL,"absolute_difference" DECIMAL(14,6),"relative_difference" DECIMAL(14,8),"configured_tolerance" DECIMAL(14,6),"candidate_state_difference" INTEGER,"direction" TEXT,"reasons" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],"limitations" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],"completed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"integrity_hash" TEXT NOT NULL);
CREATE TABLE "validation_dimension_result" ("id" UUID PRIMARY KEY,"record_id" UUID NOT NULL REFERENCES "validation_record"("id"),"dimension" TEXT NOT NULL,"target_value" JSONB,"reference_value" JSONB,"outcome" TEXT NOT NULL,"reason" TEXT);
CREATE INDEX "validation_dimension_result_record_dimension_idx" ON "validation_dimension_result"("record_id","dimension");
CREATE TABLE "validation_technical_failure" ("id" UUID PRIMARY KEY,"comparison_id" UUID NOT NULL REFERENCES "validation_comparison"("id"),"code" TEXT NOT NULL,"message" TEXT NOT NULL,"details" JSONB,"occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE "candidate_operational_experience" ("id" UUID PRIMARY KEY,"validation_record_id" UUID UNIQUE NOT NULL REFERENCES "validation_record"("id"),"tenant_id" UUID NOT NULL,"status" TEXT NOT NULL DEFAULT 'CANDIDATE',"payload" JSONB NOT NULL,"proposed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX "candidate_operational_experience_status_idx" ON "candidate_operational_experience"("tenant_id","status","proposed_at");
CREATE OR REPLACE FUNCTION reject_validation_mutation() RETURNS trigger AS $$ BEGIN RAISE EXCEPTION 'Validation records are immutable'; END; $$ LANGUAGE plpgsql;
CREATE TRIGGER validation_record_immutable BEFORE UPDATE OR DELETE ON "validation_record" FOR EACH ROW EXECUTE FUNCTION reject_validation_mutation();
CREATE TRIGGER validation_comparability_immutable BEFORE UPDATE OR DELETE ON "validation_comparability_assessment" FOR EACH ROW EXECUTE FUNCTION reject_validation_mutation();
CREATE TRIGGER validation_independence_immutable BEFORE UPDATE OR DELETE ON "validation_independence_assessment" FOR EACH ROW EXECUTE FUNCTION reject_validation_mutation();
