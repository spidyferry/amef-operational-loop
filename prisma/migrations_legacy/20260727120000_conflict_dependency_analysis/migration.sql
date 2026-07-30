CREATE TABLE "comparability_assessment" (
 "id" UUID PRIMARY KEY, "context_id" UUID NOT NULL, "left_result_id" UUID NOT NULL, "right_result_id" UUID NOT NULL,
 "outcome" TEXT NOT NULL, "same_facility" BOOLEAN NOT NULL, "same_zone" BOOLEAN NOT NULL,
 "zone_version_compatible" BOOLEAN NOT NULL, "represented_time_delta_ms" BIGINT NOT NULL,
 "coverage_compatible" BOOLEAN NOT NULL, "units_compatible" BOOLEAN NOT NULL,
 "vehicle_classes_compatible" BOOLEAN NOT NULL, "purpose_compatible" BOOLEAN NOT NULL,
 "semantics_compatible" BOOLEAN NOT NULL, "reasons" TEXT[] NOT NULL, "method_version" TEXT NOT NULL,
 "integrity_hash" TEXT NOT NULL, "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "comparability_pair_unique" UNIQUE ("context_id","left_result_id","right_result_id")
);
CREATE INDEX "comparability_context_outcome_idx" ON "comparability_assessment"("context_id","outcome");

CREATE TABLE "conflict_relation" (
 "id" UUID PRIMARY KEY, "context_id" UUID NOT NULL, "comparability_id" UUID NOT NULL UNIQUE,
 "left_evidence_id" UUID NOT NULL, "right_evidence_id" UUID NOT NULL, "severity" TEXT NOT NULL,
 "basis" JSONB NOT NULL, "method_version" TEXT NOT NULL, "limitations" TEXT[] NOT NULL,
 "integrity_hash" TEXT NOT NULL, "established_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "conflict_pair_unique" UNIQUE ("context_id","left_evidence_id","right_evidence_id")
);
CREATE INDEX "conflict_context_severity_idx" ON "conflict_relation"("context_id","severity");
CREATE TABLE "conflict_assessment" (
 "id" UUID PRIMARY KEY, "relation_id" UUID NOT NULL REFERENCES "conflict_relation"("id"), "factor_code" TEXT NOT NULL,
 "value" DECIMAL(10,7), "details" JSONB, "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE("relation_id","factor_code")
);

CREATE TABLE "dependency_relation" (
 "id" UUID PRIMARY KEY, "context_id" UUID NOT NULL, "left_evidence_id" UUID NOT NULL, "right_evidence_id" UUID NOT NULL,
 "dependency_type" TEXT NOT NULL, "confidence" DECIMAL(8,7) NOT NULL, "basis" JSONB NOT NULL,
 "source_records" JSONB NOT NULL, "method_version" TEXT NOT NULL, "limitations" TEXT[] NOT NULL,
 "information_group_key" TEXT NOT NULL, "integrity_hash" TEXT NOT NULL,
 "established_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE("context_id","left_evidence_id","right_evidence_id","dependency_type")
);
CREATE INDEX "dependency_context_type_idx" ON "dependency_relation"("context_id","dependency_type");
CREATE INDEX "dependency_context_group_idx" ON "dependency_relation"("context_id","information_group_key");
CREATE TABLE "dependency_assessment" (
 "id" UUID PRIMARY KEY, "relation_id" UUID NOT NULL REFERENCES "dependency_relation"("id"), "factor_code" TEXT NOT NULL,
 "value" DECIMAL(8,7), "details" JSONB, "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE("relation_id","factor_code")
);
CREATE TABLE "information_origin" (
 "id" UUID PRIMARY KEY, "evidence_id" UUID NOT NULL, "origin_type" TEXT NOT NULL, "origin_reference" TEXT NOT NULL,
 "confidence" DECIMAL(8,7) NOT NULL, "basis" JSONB, "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE("evidence_id","origin_type","origin_reference")
);
CREATE INDEX "information_origin_lookup_idx" ON "information_origin"("origin_type","origin_reference");
CREATE TABLE "exposure_relation" (
 "id" UUID PRIMARY KEY, "evidence_id" UUID NOT NULL, "exposure_type" TEXT NOT NULL, "exposed_reference" TEXT,
 "confidence" DECIMAL(8,7) NOT NULL, "basis" JSONB, "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "exposure_relation_evidence_type_idx" ON "exposure_relation"("evidence_id","exposure_type");

-- Immutable analysis records: updates and deletes are prohibited.
CREATE OR REPLACE FUNCTION prevent_relation_mutation() RETURNS trigger AS $$ BEGIN
  RAISE EXCEPTION 'AMEF relation-analysis records are immutable';
END; $$ LANGUAGE plpgsql;
DO $$ DECLARE t text; BEGIN
 FOREACH t IN ARRAY ARRAY['comparability_assessment','conflict_relation','conflict_assessment','dependency_relation','dependency_assessment','information_origin','exposure_relation'] LOOP
  EXECUTE format('CREATE TRIGGER %I_immutable BEFORE UPDATE OR DELETE ON %I FOR EACH ROW EXECUTE FUNCTION prevent_relation_mutation()', t, t);
 END LOOP;
END $$;
