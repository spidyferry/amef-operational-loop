CREATE TABLE "qualification_purpose" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(), "code" TEXT NOT NULL, "description" TEXT, "active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "qualification_purpose_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "qualification_purpose_code_key" ON "qualification_purpose"("code");

CREATE TABLE "qualification_episode" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(), "tenant_id" UUID NOT NULL, "observation_id" UUID NOT NULL, "purpose" TEXT NOT NULL,
  "method_version" TEXT NOT NULL, "configuration_bundle_id" UUID, "status" TEXT NOT NULL DEFAULT 'CREATED',
  "started_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "completed_at" TIMESTAMPTZ(3), "correlation_id" TEXT, "causation_id" TEXT,
  "created_by" UUID, "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "qualification_episode_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "qualification_episode_tenant_id_started_at_idx" ON "qualification_episode"("tenant_id", "started_at");
CREATE INDEX "qualification_episode_observation_id_purpose_idx" ON "qualification_episode"("observation_id", "purpose");

CREATE TABLE "qualification_record" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(), "episode_id" UUID NOT NULL, "observation_id" UUID NOT NULL, "claim_id" UUID NOT NULL,
  "purpose" TEXT NOT NULL, "facility_id" UUID, "zone_id" UUID, "method_version" TEXT NOT NULL, "configuration_bundle_id" UUID NOT NULL,
  "outcome" TEXT NOT NULL, "reasons" TEXT[] NOT NULL, "started_at" TIMESTAMPTZ(3) NOT NULL, "completed_at" TIMESTAMPTZ(3) NOT NULL,
  "correlation_id" TEXT, "causation_id" TEXT, "integrity_hash" TEXT NOT NULL, "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "qualification_record_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "qualification_record_outcome_check" CHECK ("outcome" IN ('QUALIFIED','QUALIFIED_WITH_LIMITATIONS','NOT_QUALIFIED','QUALIFICATION_TECHNICAL_FAILURE'))
);
CREATE UNIQUE INDEX "qualification_record_episode_id_claim_id_key" ON "qualification_record"("episode_id", "claim_id");
CREATE INDEX "qualification_record_observation_id_purpose_idx" ON "qualification_record"("observation_id", "purpose");
CREATE INDEX "qualification_record_outcome_completed_at_idx" ON "qualification_record"("outcome", "completed_at");

CREATE TABLE "qualification_limitation" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(), "qualification_record_id" UUID NOT NULL, "code" TEXT NOT NULL, "description" TEXT, "details" JSONB,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "qualification_limitation_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "qualification_limitation_qualification_record_id_idx" ON "qualification_limitation"("qualification_record_id");

CREATE TABLE "qualification_rule_execution" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(), "qualification_record_id" UUID NOT NULL, "rule_code" TEXT NOT NULL, "rule_version" TEXT NOT NULL,
  "outcome" TEXT NOT NULL, "reason_code" TEXT, "details" JSONB, "executed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "qualification_rule_execution_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "qualification_rule_execution_qualification_record_id_rule_code_idx" ON "qualification_rule_execution"("qualification_record_id", "rule_code");

CREATE TABLE "qualification_technical_failure" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(), "episode_id" UUID NOT NULL, "code" TEXT NOT NULL, "message" TEXT NOT NULL, "details" JSONB,
  "occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "qualification_technical_failure_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "qualification_technical_failure_episode_id_key" ON "qualification_technical_failure"("episode_id");

CREATE TABLE "evidence" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(), "tenant_id" UUID NOT NULL, "observation_id" UUID NOT NULL, "claim_id" UUID NOT NULL,
  "qualification_record_id" UUID NOT NULL, "purpose" TEXT NOT NULL, "qualified_semantics" TEXT NOT NULL, "normalized_value" JSONB, "unit" TEXT,
  "facility_id" UUID, "zone_id" UUID, "represented_time" TIMESTAMPTZ(3) NOT NULL, "producer_id" UUID NOT NULL,
  "producer_confidence" DECIMAL(6,5), "limitations" JSONB, "established_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lifecycle" TEXT NOT NULL DEFAULT 'ESTABLISHED', "integrity_hash" TEXT NOT NULL, CONSTRAINT "evidence_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "evidence_qualification_record_id_key" ON "evidence"("qualification_record_id");
CREATE INDEX "evidence_tenant_id_represented_time_idx" ON "evidence"("tenant_id", "represented_time");
CREATE INDEX "evidence_zone_id_purpose_represented_time_idx" ON "evidence"("zone_id", "purpose", "represented_time");

ALTER TABLE "qualification_episode" ADD CONSTRAINT "qualification_episode_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "qualification_episode" ADD CONSTRAINT "qualification_episode_observation_id_fkey" FOREIGN KEY ("observation_id") REFERENCES "observation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "qualification_episode" ADD CONSTRAINT "qualification_episode_configuration_bundle_id_fkey" FOREIGN KEY ("configuration_bundle_id") REFERENCES "configuration_bundle"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "qualification_record" ADD CONSTRAINT "qualification_record_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "qualification_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "qualification_record" ADD CONSTRAINT "qualification_record_observation_id_fkey" FOREIGN KEY ("observation_id") REFERENCES "observation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "qualification_record" ADD CONSTRAINT "qualification_record_claim_id_fkey" FOREIGN KEY ("claim_id") REFERENCES "observation_claim"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "qualification_record" ADD CONSTRAINT "qualification_record_configuration_bundle_id_fkey" FOREIGN KEY ("configuration_bundle_id") REFERENCES "configuration_bundle"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "qualification_limitation" ADD CONSTRAINT "qualification_limitation_qualification_record_id_fkey" FOREIGN KEY ("qualification_record_id") REFERENCES "qualification_record"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "qualification_rule_execution" ADD CONSTRAINT "qualification_rule_execution_qualification_record_id_fkey" FOREIGN KEY ("qualification_record_id") REFERENCES "qualification_record"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "qualification_technical_failure" ADD CONSTRAINT "qualification_technical_failure_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "qualification_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "evidence" ADD CONSTRAINT "evidence_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "evidence" ADD CONSTRAINT "evidence_observation_id_fkey" FOREIGN KEY ("observation_id") REFERENCES "observation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "evidence" ADD CONSTRAINT "evidence_claim_id_fkey" FOREIGN KEY ("claim_id") REFERENCES "observation_claim"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "evidence" ADD CONSTRAINT "evidence_qualification_record_id_fkey" FOREIGN KEY ("qualification_record_id") REFERENCES "qualification_record"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

INSERT INTO "qualification_purpose" ("code", "description") VALUES
('CURRENT_OPERATIONAL_ESTIMATION','Current operational estimation'),('RETROSPECTIVE_ESTIMATION','Retrospective estimation'),
('VALIDATION_REFERENCE','Validation reference'),('LEARNING_CANDIDATE','Learning candidate'),('DATASET_CANDIDATE','Dataset candidate'),('RESEARCH_ANALYSIS','Research analysis')
ON CONFLICT ("code") DO NOTHING;
