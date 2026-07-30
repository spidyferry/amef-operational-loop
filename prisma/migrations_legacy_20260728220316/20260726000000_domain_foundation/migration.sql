-- Drop existing tables from prior migrations (safe: no production data yet)
DROP TABLE IF EXISTS "outbox_delivery_attempt" CASCADE;
DROP TABLE IF EXISTS "outbox_event" CASCADE;
DROP TABLE IF EXISTS "idempotency_record" CASCADE;
DROP TABLE IF EXISTS "system_metadata" CASCADE;
DROP TABLE IF EXISTS "migration_marker" CASCADE;

-- ---------------------------------------------------------------------------
-- Tenant
-- ---------------------------------------------------------------------------
CREATE TABLE "tenant" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "tenant_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "tenant_slug_key" ON "tenant"("slug");

-- ---------------------------------------------------------------------------
-- Identity
-- ---------------------------------------------------------------------------
CREATE TABLE "user" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenant_id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "display_name" TEXT NOT NULL,
    "password_hash" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "disabled_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "user_tenant_id_email_key" ON "user"("tenant_id", "email");
CREATE INDEX "user_tenant_id_idx" ON "user"("tenant_id");

CREATE TABLE "role" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "role_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "permission" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "permission_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "permission_name_key" ON "permission"("name");

CREATE TABLE "user_role" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "role_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_role_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "user_role_user_id_role_id_key" ON "user_role"("user_id", "role_id");

CREATE TABLE "role_permission" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "role_id" UUID NOT NULL,
    "permission_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "role_permission_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "role_permission_role_id_permission_id_key" ON "role_permission"("role_id", "permission_id");

-- Add FKs for identity
ALTER TABLE "user" ADD CONSTRAINT "user_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "user_role" ADD CONSTRAINT "user_role_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "user_role" ADD CONSTRAINT "user_role_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "role"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "role_permission" ADD CONSTRAINT "role_permission_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "role"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "role_permission" ADD CONSTRAINT "role_permission_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ---------------------------------------------------------------------------
-- Facility and Zones
-- ---------------------------------------------------------------------------
CREATE TABLE "facility" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenant_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "facility_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "facility_tenant_id_idx" ON "facility"("tenant_id");
ALTER TABLE "facility" ADD CONSTRAINT "facility_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "parking_zone" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "facility_id" UUID NOT NULL,
    "stable_key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "parking_zone_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "parking_zone_facility_id_stable_key_key" ON "parking_zone"("facility_id", "stable_key");
ALTER TABLE "parking_zone" ADD CONSTRAINT "parking_zone_facility_id_fkey" FOREIGN KEY ("facility_id") REFERENCES "facility"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "zone_version" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "zone_id" UUID NOT NULL,
    "version_number" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "geometry" JSONB,
    "metadata" JSONB,
    "effective_from" TIMESTAMPTZ(3) NOT NULL,
    "effective_until" TIMESTAMPTZ(3),
    "recorded_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "zone_version_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "zone_version_zone_id_version_number_key" ON "zone_version"("zone_id", "version_number");
ALTER TABLE "zone_version" ADD CONSTRAINT "zone_version_zone_id_fkey" FOREIGN KEY ("zone_id") REFERENCES "parking_zone"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "zone_capacity_version" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "zone_version_id" UUID NOT NULL,
    "version_number" INTEGER NOT NULL,
    "capacity" INTEGER NOT NULL,
    "capacity_unit" TEXT NOT NULL DEFAULT 'SLOT',
    "status" TEXT NOT NULL DEFAULT 'draft',
    "effective_from" TIMESTAMPTZ(3) NOT NULL,
    "effective_until" TIMESTAMPTZ(3),
    "recorded_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "activated_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "zone_capacity_version_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "zone_capacity_version_zone_version_id_version_number_key" ON "zone_capacity_version"("zone_version_id", "version_number");
-- Raw SQL constraint: positive capacity (Prisma cannot express CHECK constraints)
ALTER TABLE "zone_capacity_version" ADD CONSTRAINT "zone_capacity_version_capacity_positive" CHECK ("capacity" > 0);
ALTER TABLE "zone_capacity_version" ADD CONSTRAINT "zone_capacity_version_zone_version_id_fkey" FOREIGN KEY ("zone_version_id") REFERENCES "zone_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "operational_mode_record" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "zone_id" UUID NOT NULL,
    "mode" TEXT NOT NULL,
    "effective_from" TIMESTAMPTZ(3) NOT NULL,
    "effective_until" TIMESTAMPTZ(3),
    "recorded_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "operational_mode_record_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "operational_mode_record_zone_id_effective_from_idx" ON "operational_mode_record"("zone_id", "effective_from");
-- Raw SQL constraint: valid operational modes
ALTER TABLE "operational_mode_record" ADD CONSTRAINT "operational_mode_record_mode_valid"
  CHECK ("mode" IN ('OPEN', 'CLOSED', 'RESTRICTED', 'MAINTENANCE', 'UNKNOWN_OPERATIONAL_MODE'));
ALTER TABLE "operational_mode_record" ADD CONSTRAINT "operational_mode_record_zone_id_fkey" FOREIGN KEY ("zone_id") REFERENCES "parking_zone"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ---------------------------------------------------------------------------
-- Producers
-- ---------------------------------------------------------------------------
CREATE TABLE "producer" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenant_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "producer_type" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "producer_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "producer_tenant_id_idx" ON "producer"("tenant_id");
-- Raw SQL constraint: valid producer types
ALTER TABLE "producer" ADD CONSTRAINT "producer_producer_type_valid"
  CHECK ("producer_type" IN ('HUMAN_CROWD', 'PARKING_OFFICER', 'FRAME_ANNOTATOR', 'CAMERA', 'MODEL_DEPLOYMENT', 'SYSTEM_IMPORT'));

CREATE TABLE "producer_registration" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "producer_id" UUID NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "registered_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "suspended_at" TIMESTAMPTZ(3),
    "revoked_at" TIMESTAMPTZ(3),
    "retired_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "producer_registration_pkey" PRIMARY KEY ("id")
);
ALTER TABLE "producer_registration" ADD CONSTRAINT "producer_registration_status_valid"
  CHECK ("status" IN ('DRAFT', 'ACTIVE', 'SUSPENDED', 'REVOKED', 'RETIRED', 'COMPROMISED'));
ALTER TABLE "producer_registration" ADD CONSTRAINT "producer_registration_producer_id_fkey" FOREIGN KEY ("producer_id") REFERENCES "producer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "producer_credential_reference" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "producer_id" UUID NOT NULL,
    "credential_type" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "issued_at" TIMESTAMPTZ(3),
    "expires_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "producer_credential_reference_pkey" PRIMARY KEY ("id")
);
ALTER TABLE "producer_credential_reference" ADD CONSTRAINT "producer_credential_reference_producer_id_fkey" FOREIGN KEY ("producer_id") REFERENCES "producer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "producer_scope" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "producer_id" UUID NOT NULL,
    "scope_type" TEXT NOT NULL,
    "scope_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "producer_scope_pkey" PRIMARY KEY ("id")
);
ALTER TABLE "producer_scope" ADD CONSTRAINT "producer_scope_producer_id_fkey" FOREIGN KEY ("producer_id") REFERENCES "producer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ---------------------------------------------------------------------------
-- Artifacts
-- ---------------------------------------------------------------------------
CREATE TABLE "artifact" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenant_id" UUID NOT NULL,
    "producer_id" UUID NOT NULL,
    "facility_id" UUID,
    "zone_id" UUID,
    "privacy_class" TEXT NOT NULL DEFAULT 'PRIVATE',
    "retention_status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "artifact_pkey" PRIMARY KEY ("id")
);
-- Raw SQL constraint: artifact private by default
ALTER TABLE "artifact" ADD CONSTRAINT "artifact_privacy_class_valid"
  CHECK ("privacy_class" IN ('PRIVATE', 'INTERNAL', 'PUBLIC'));
ALTER TABLE "artifact" ADD CONSTRAINT "artifact_producer_id_fkey" FOREIGN KEY ("producer_id") REFERENCES "producer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "artifact_version" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "artifact_id" UUID NOT NULL,
    "version_number" INTEGER NOT NULL,
    "media_type" TEXT NOT NULL,
    "size_bytes" BIGINT NOT NULL,
    "content_hash" TEXT NOT NULL,
    "capture_time" TIMESTAMPTZ(3) NOT NULL,
    "upload_time" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "transformation_lineage" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "artifact_version_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "artifact_version_artifact_id_version_number_key" ON "artifact_version"("artifact_id", "version_number");
-- Raw SQL constraint: non-negative artifact size
ALTER TABLE "artifact_version" ADD CONSTRAINT "artifact_version_size_bytes_non_negative" CHECK ("size_bytes" >= 0);
ALTER TABLE "artifact_version" ADD CONSTRAINT "artifact_version_artifact_id_fkey" FOREIGN KEY ("artifact_id") REFERENCES "artifact"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "artifact_storage_reference" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "artifact_version_id" UUID NOT NULL,
    "bucket" TEXT NOT NULL,
    "object_key" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "artifact_storage_reference_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "artifact_storage_reference_bucket_object_key_key" ON "artifact_storage_reference"("bucket", "object_key");
ALTER TABLE "artifact_storage_reference" ADD CONSTRAINT "artifact_storage_reference_artifact_version_id_fkey" FOREIGN KEY ("artifact_version_id") REFERENCES "artifact_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "artifact_transformation" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "source_artifact_version_id" UUID NOT NULL,
    "target_artifact_version_id" UUID NOT NULL,
    "transformation_type" TEXT NOT NULL,
    "parameters" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "artifact_transformation_pkey" PRIMARY KEY ("id")
);

-- ---------------------------------------------------------------------------
-- Configuration
-- ---------------------------------------------------------------------------
CREATE TABLE "configuration_item" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "key" TEXT NOT NULL,
    "description" TEXT,
    "data_type" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "configuration_item_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "configuration_item_key_key" ON "configuration_item"("key");

CREATE TABLE "configuration_version" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "item_id" UUID NOT NULL,
    "version_number" INTEGER NOT NULL,
    "value" JSONB NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "scope_type" TEXT NOT NULL DEFAULT 'global',
    "scope_id" UUID,
    "effective_from" TIMESTAMPTZ(3) NOT NULL,
    "effective_until" TIMESTAMPTZ(3),
    "recorded_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approved_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "configuration_version_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "configuration_version_item_id_version_number_key" ON "configuration_version"("item_id", "version_number");
-- Raw SQL constraint: valid configuration statuses
ALTER TABLE "configuration_version" ADD CONSTRAINT "configuration_version_status_valid"
  CHECK ("status" IN ('DRAFT', 'UNDER_REVIEW', 'APPROVED', 'SCHEDULED', 'ACTIVE', 'SUPERSEDED', 'ROLLED_BACK', 'RETIRED', 'REJECTED'));
-- Raw SQL constraint: valid scope types
ALTER TABLE "configuration_version" ADD CONSTRAINT "configuration_version_scope_type_valid"
  CHECK ("scope_type" IN ('global', 'tenant', 'facility', 'zone', 'process', 'purpose', 'environment'));
ALTER TABLE "configuration_version" ADD CONSTRAINT "configuration_version_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "configuration_item"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "configuration_approval" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "version_id" UUID NOT NULL,
    "approver_id" UUID,
    "decision" TEXT NOT NULL,
    "reason" TEXT,
    "approved_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "configuration_approval_pkey" PRIMARY KEY ("id")
);
ALTER TABLE "configuration_approval" ADD CONSTRAINT "configuration_approval_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "configuration_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "configuration_activation" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "version_id" UUID NOT NULL,
    "activated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deactivated_at" TIMESTAMPTZ(3),

    CONSTRAINT "configuration_activation_pkey" PRIMARY KEY ("id")
);
ALTER TABLE "configuration_activation" ADD CONSTRAINT "configuration_activation_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "configuration_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "configuration_bundle" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "frozen_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "configuration_bundle_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "configuration_bundle_entry" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "bundle_id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "configuration_bundle_entry_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "configuration_bundle_entry_bundle_id_version_id_key" ON "configuration_bundle_entry"("bundle_id", "version_id");
ALTER TABLE "configuration_bundle_entry" ADD CONSTRAINT "configuration_bundle_entry_bundle_id_fkey" FOREIGN KEY ("bundle_id") REFERENCES "configuration_bundle"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "configuration_bundle_entry" ADD CONSTRAINT "configuration_bundle_entry_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "configuration_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ---------------------------------------------------------------------------
-- Audit
-- ---------------------------------------------------------------------------
CREATE TABLE "audit_event" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "actor_id" UUID,
    "actor_type" TEXT,
    "tenant_id" UUID,
    "action" TEXT NOT NULL,
    "resource_type" TEXT NOT NULL,
    "resource_id" TEXT,
    "details" JSONB,
    "request_id" TEXT,
    "correlation_id" TEXT,
    "causation_id" TEXT,
    "trace_id" TEXT,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL,
    "recorded_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_event_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "audit_event_actor_id_occurred_at_idx" ON "audit_event"("actor_id", "occurred_at");
CREATE INDEX "audit_event_resource_type_resource_id_idx" ON "audit_event"("resource_type", "resource_id");

-- ---------------------------------------------------------------------------
-- Technical Supporting Models
-- ---------------------------------------------------------------------------
CREATE TABLE "system_metadata" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "system_metadata_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "system_metadata_key_key" ON "system_metadata"("key");

CREATE TABLE "migration_marker" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "applied_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "migration_marker_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "migration_marker_name_key" ON "migration_marker"("name");

CREATE TABLE "outbox_event" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "event_type" TEXT NOT NULL,
    "event_version" INTEGER NOT NULL DEFAULT 1,
    "subject" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "headers" JSONB,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL,
    "recorded_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "correlation_id" TEXT,
    "causation_id" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "retry_count" INTEGER NOT NULL DEFAULT 0,
    "max_retries" INTEGER NOT NULL DEFAULT 5,
    "next_attempt_at" TIMESTAMPTZ(3),
    "published_at" TIMESTAMPTZ(3),
    "failed_at" TIMESTAMPTZ(3),
    "dead_letter_at" TIMESTAMPTZ(3),
    "last_error" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "outbox_event_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "outbox_event_status_next_attempt_at_idx" ON "outbox_event"("status", "next_attempt_at");

CREATE TABLE "outbox_delivery_attempt" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "outbox_event_id" UUID NOT NULL,
    "attempt_number" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "error" TEXT,
    "attempted_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "outbox_delivery_attempt_pkey" PRIMARY KEY ("id")
);
ALTER TABLE "outbox_delivery_attempt" ADD CONSTRAINT "outbox_delivery_attempt_outbox_event_id_fkey" FOREIGN KEY ("outbox_event_id") REFERENCES "outbox_event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "idempotency_record" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "scope" TEXT NOT NULL DEFAULT 'default',
    "key" TEXT NOT NULL,
    "payload_hash" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "response_ref" TEXT,
    "result" JSONB,
    "error" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ(3),

    CONSTRAINT "idempotency_record_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "idempotency_record_scope_key_key" ON "idempotency_record"("scope", "key");
CREATE INDEX "idempotency_record_scope_key_payload_hash_idx" ON "idempotency_record"("scope", "key", "payload_hash");
