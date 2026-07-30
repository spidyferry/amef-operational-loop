ALTER TABLE "evidence"
  ADD COLUMN "zone_version_id" UUID,
  ADD COLUMN "time_precision" TEXT NOT NULL DEFAULT 'EXACT',
  ADD COLUMN "time_uncertainty" DECIMAL(12,3),
  ADD COLUMN "spatial_coverage" JSONB,
  ADD COLUMN "coverage_type" TEXT,
  ADD COLUMN "observation_mode" TEXT NOT NULL DEFAULT 'SYSTEM_IMPORT',
  ADD COLUMN "uncertainty" JSONB;

ALTER TABLE "evidence" ADD CONSTRAINT "evidence_zone_version_id_fkey"
  FOREIGN KEY ("zone_version_id") REFERENCES "zone_version"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "evidence" ADD CONSTRAINT "evidence_producer_id_fkey"
  FOREIGN KEY ("producer_id") REFERENCES "producer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "evidence_artifact_reference" (
  "id" UUID NOT NULL,
  "evidence_id" UUID NOT NULL,
  "artifact_id" UUID NOT NULL,
  "purpose" TEXT,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "evidence_artifact_reference_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "evidence_artifact_reference_evidence_id_fkey" FOREIGN KEY ("evidence_id") REFERENCES "evidence"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "evidence_artifact_reference_artifact_id_fkey" FOREIGN KEY ("artifact_id") REFERENCES "artifact"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "evidence_artifact_reference_evidence_id_artifact_id_key" ON "evidence_artifact_reference"("evidence_id", "artifact_id");
CREATE INDEX "evidence_artifact_reference_artifact_id_evidence_id_idx" ON "evidence_artifact_reference"("artifact_id", "evidence_id");

CREATE TABLE "evidence_supersession_relation" (
  "id" UUID NOT NULL,
  "superseding_evidence_id" UUID NOT NULL,
  "superseded_evidence_id" UUID NOT NULL,
  "reason_code" TEXT NOT NULL,
  "created_by" UUID,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "evidence_supersession_relation_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "evidence_supersession_relation_superseding_fkey" FOREIGN KEY ("superseding_evidence_id") REFERENCES "evidence"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "evidence_supersession_relation_superseded_fkey" FOREIGN KEY ("superseded_evidence_id") REFERENCES "evidence"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "evidence_supersession_not_self" CHECK ("superseding_evidence_id" <> "superseded_evidence_id")
);
CREATE UNIQUE INDEX "evidence_supersession_relation_pair_key" ON "evidence_supersession_relation"("superseding_evidence_id", "superseded_evidence_id");

CREATE TABLE "evidence_redaction" (
  "id" UUID NOT NULL,
  "evidence_id" UUID NOT NULL,
  "reason_code" TEXT NOT NULL,
  "redacted_fields" TEXT[] NOT NULL,
  "notes" TEXT,
  "actor_user_id" UUID NOT NULL,
  "redacted_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "evidence_redaction_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "evidence_redaction_evidence_id_fkey" FOREIGN KEY ("evidence_id") REFERENCES "evidence"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "evidence_redaction_evidence_id_redacted_at_idx" ON "evidence_redaction"("evidence_id", "redacted_at");

ALTER TABLE "evidence" ADD CONSTRAINT "evidence_lifecycle_check"
  CHECK ("lifecycle" IN ('ESTABLISHED','SUPERSEDED','ARCHIVED','REDACTED','DELETED_UNDER_POLICY'));

CREATE OR REPLACE FUNCTION prevent_evidence_semantic_update() RETURNS trigger AS $$
BEGIN
  IF ROW(NEW."tenant_id", NEW."observation_id", NEW."claim_id", NEW."qualification_record_id", NEW."purpose", NEW."qualified_semantics", NEW."normalized_value", NEW."unit", NEW."facility_id", NEW."zone_id", NEW."zone_version_id", NEW."represented_time", NEW."time_precision", NEW."time_uncertainty", NEW."spatial_coverage", NEW."coverage_type", NEW."producer_id", NEW."observation_mode", NEW."producer_confidence", NEW."uncertainty", NEW."limitations", NEW."established_at", NEW."integrity_hash")
     IS DISTINCT FROM
     ROW(OLD."tenant_id", OLD."observation_id", OLD."claim_id", OLD."qualification_record_id", OLD."purpose", OLD."qualified_semantics", OLD."normalized_value", OLD."unit", OLD."facility_id", OLD."zone_id", OLD."zone_version_id", OLD."represented_time", OLD."time_precision", OLD."time_uncertainty", OLD."spatial_coverage", OLD."coverage_type", OLD."producer_id", OLD."observation_mode", OLD."producer_confidence", OLD."uncertainty", OLD."limitations", OLD."established_at", OLD."integrity_hash") THEN
    RAISE EXCEPTION 'Evidence semantic fields are immutable';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER evidence_semantic_immutable BEFORE UPDATE ON "evidence"
FOR EACH ROW EXECUTE FUNCTION prevent_evidence_semantic_update();
