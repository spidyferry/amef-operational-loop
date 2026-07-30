-- CreateEnum
CREATE TYPE "CandidateState" AS ENUM ('S1', 'S2', 'S3', 'S4');

-- CreateEnum
CREATE TYPE "ObservationMode" AS ENUM ('CROWD_STATE_REPORT', 'CROWD_COUNT_REPORT', 'OFFICER_FIELD_REPORT', 'FRAME_ANNOTATION', 'MODEL_INFERENCE', 'CAMERA_SENSOR_EVENT', 'SYSTEM_IMPORT', 'CROWD_CONTEXT_REPORT', 'CORRECTION', 'WITHDRAWAL');

-- CreateEnum
CREATE TYPE "CameraLifecycle" AS ENUM ('DRAFT', 'ACTIVE', 'SUSPENDED', 'RETIRED', 'REVOKED');

-- CreateEnum
CREATE TYPE "CameraHealthStatus" AS ENUM ('HEALTHY', 'DEGRADED', 'OFFLINE', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "CameraClockStatus" AS ENUM ('SYNCHRONIZED', 'DRIFT_DETECTED', 'UNSYNCHRONIZED', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "ArtifactAvailability" AS ENUM ('PENDING_UPLOAD', 'AVAILABLE', 'REJECTED', 'DELETED');

-- CreateEnum
CREATE TYPE "ArtifactRetentionLifecycle" AS ENUM ('ACTIVE', 'RETENTION_HOLD', 'SCHEDULED_FOR_DELETION', 'DELETED_UNDER_POLICY', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ModelLifecycle" AS ENUM ('DRAFT', 'CANDIDATE', 'UNDER_EVALUATION', 'APPROVED', 'APPROVED_FOR_SIMULATION', 'APPROVED_FOR_SHADOW', 'APPROVED_FOR_OPERATIONAL_USE', 'ACTIVE', 'SUSPENDED', 'ROLLED_BACK', 'RETIRED', 'REJECTED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "ModelDeploymentType" AS ENUM ('SIMULATION', 'SHADOW', 'CANARY', 'OPERATIONAL', 'DISABLED');

-- CreateEnum
CREATE TYPE "ModelDevelopmentRunStatus" AS ENUM ('CREATED', 'RUNNING', 'COMPLETED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ModelApprovalPurpose" AS ENUM ('SIMULATION', 'SHADOW', 'OPERATIONAL');

-- CreateEnum
CREATE TYPE "ModelArtifactType" AS ENUM ('WEIGHTS', 'CONFIGURATION', 'CLASS_MAPPING', 'PREPROCESSING', 'POSTPROCESSING', 'SIGNATURE', 'OTHER');

-- CreateEnum
CREATE TYPE "ModelObservationPurpose" AS ENUM ('SIMULATION', 'SHADOW', 'CANARY', 'OPERATIONAL');

-- CreateEnum
CREATE TYPE "ModelDriftType" AS ENUM ('OUTPUT_DISTRIBUTION', 'CANDIDATE_STATE_DISTRIBUTION', 'CONFIDENCE', 'COUNT', 'VALIDATION_DIFFERENCE', 'CAMERA_DEGRADATION', 'FAILURE_RATE', 'LATENCY', 'ARTIFACT_QUALITY', 'INPUT_SCHEMA');

-- CreateEnum
CREATE TYPE "ModelDriftOutcome" AS ENUM ('WITHIN_BASELINE', 'WARNING', 'MATERIAL_DRIFT', 'TECHNICAL_FAILURE');

-- CreateEnum
CREATE TYPE "DeploymentHealthStatus" AS ENUM ('HEALTHY', 'DEGRADED', 'UNAVAILABLE', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "HumanTaskType" AS ENUM ('FIELD_ZONE_OBSERVATION', 'FRAME_ANNOTATION', 'CAMERA_HEALTH_INSPECTION', 'CONFLICT_REVIEW', 'SAFE_ABSTENTION_REVIEW', 'ZONE_CAPACITY_REVIEW', 'OPERATIONAL_MODE_CONFIRMATION', 'DATASET_ANNOTATION', 'RESEARCH_VALIDATION');

-- CreateEnum
CREATE TYPE "HumanTaskStatus" AS ENUM ('CREATED', 'QUEUED', 'ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'SUBMITTED', 'COMPLETED', 'CANNOT_OBSERVE', 'DECLINED_UNSAFE', 'EXPIRED', 'CANCELLED', 'FAILED_TECHNICALLY');

-- CreateEnum
CREATE TYPE "HumanTaskBlindness" AS ENUM ('BLIND', 'PARTIALLY_BLIND', 'NON_BLIND', 'NOT_APPLICABLE');

-- CreateEnum
CREATE TYPE "HumanTaskAssignmentStatus" AS ENUM ('ACTIVE', 'REASSIGNED', 'COMPLETED', 'CANCELLED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "QuarantineCaseStatus" AS ENUM ('OPEN', 'TRIAGED', 'UNDER_REVIEW', 'AWAITING_VALIDATION', 'AWAITING_MAINTENANCE', 'AWAITING_NEW_EVIDENCE', 'RESOLVED_RELEASED', 'RESOLVED_RESTRICTED', 'RESOLVED_RETIRED', 'EXPIRED', 'CANCELLED', 'FAILED_TECHNICALLY');

-- CreateEnum
CREATE TYPE "QuarantineTriggerType" AS ENUM ('HIGH_ENTROPY', 'SEVERE_CONFLICT', 'PERSISTENT_CONFLICT', 'SAFE_ABSTENTION', 'LOW_SUPPORT_MARGIN', 'INADEQUATE_COVERAGE', 'CAMERA_OBSTRUCTION', 'SOURCE_INTEGRITY_ANOMALY', 'PROVENANCE_ANOMALY', 'MODEL_VERSION_ANOMALY', 'SECURITY_CONCERN', 'PRIVACY_CONCERN', 'MANUAL_REVIEW', 'VALIDATION_SEVERE_DIFFERENCE');

-- CreateEnum
CREATE TYPE "QuarantineResolutionType" AS ENUM ('NEW_OPERATIONAL_ESTIMATE', 'NEW_SAFE_ABSTENTION', 'VALIDATION_COMPLETED', 'CAMERA_REPAIRED', 'SOURCE_DISABLED', 'MODEL_ROLLED_BACK', 'OPERATIONAL_MODE_CHANGED', 'NO_ISSUE_FOUND', 'EXPIRED_WITHOUT_RESOLUTION');

-- CreateEnum
CREATE TYPE "MaintenanceCaseStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'FAILED_TECHNICALLY');

-- CreateEnum
CREATE TYPE "RewardLifecycle" AS ENUM ('PENDING', 'ELIGIBLE', 'NOT_ELIGIBLE', 'PROVISIONALLY_APPROVED', 'APPROVED', 'ISSUED', 'ADJUSTED', 'REVERSED', 'EXPIRED', 'FAILED_TECHNICALLY');

-- CreateEnum
CREATE TYPE "RewardLedgerEntryType" AS ENUM ('CREDIT', 'DEBIT', 'ADJUSTMENT', 'REVERSAL', 'EXPIRATION');

-- CreateEnum
CREATE TYPE "RewardOpportunityStatus" AS ENUM ('OPEN', 'EXHAUSTED', 'EXPIRED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "RewardUnitType" AS ENUM ('POINTS', 'BADGE', 'RECOGNITION', 'VOUCHER_REFERENCE', 'EXTERNAL_PAYMENT_REFERENCE');

-- CreateEnum
CREATE TYPE "LearningQuestionType" AS ENUM ('ESTIMATE_ACCURACY_PATTERN', 'PRODUCER_RELIABILITY', 'CONTEXTUAL_EFFECT', 'SOURCE_DEPENDENCY_PATTERN', 'REASONING_CALIBRATION', 'CONFLICT_RESOLUTION_PATTERN', 'SAFE_ABSTENTION_ANALYSIS', 'MODEL_PERFORMANCE_CONTEXT', 'TEMPORAL_RELIABILITY_PATTERN', 'ZONE_SPECIFIC_PATTERN');

-- CreateEnum
CREATE TYPE "LearningEpisodeStatus" AS ENUM ('DRAFT', 'PENDING', 'ASSESSING_ELIGIBILITY', 'ANALYSING', 'AWAITING_APPROVAL', 'COMPLETED_WITH_KNOWLEDGE_OUTCOME', 'COMPLETED_WITH_NO_UPDATE', 'FAILED_TECHNICALLY', 'CANCELLED');

-- CreateEnum
CREATE TYPE "LearningEligibilityOutcome" AS ENUM ('ELIGIBLE', 'ELIGIBLE_WITH_LIMITATIONS', 'NOT_ELIGIBLE', 'ELIGIBILITY_TECHNICAL_FAILURE');

-- CreateEnum
CREATE TYPE "LearningOutcomeType" AS ENUM ('CREATE', 'REVISE', 'SUPERSEDE', 'RETIRE', 'RESTORE', 'NO_UPDATE');

-- CreateEnum
CREATE TYPE "KnowledgeCategory" AS ENUM ('PRODUCER_RELIABILITY', 'CONTEXTUAL_EFFECT', 'TEMPORAL_PATTERN', 'SPATIAL_PATTERN', 'DEPENDENCY_PATTERN', 'SOURCE_CLASS_PATTERN', 'REASONING_CALIBRATION', 'VALIDATION_PATTERN', 'MODEL_PERFORMANCE_CONTEXT', 'ZONE_OPERATIONAL_PATTERN');

-- CreateEnum
CREATE TYPE "KnowledgeVersionLifecycle" AS ENUM ('CANDIDATE', 'ACTIVE', 'SUPERSEDED', 'RETIRED', 'RESTORED', 'REJECTED', 'EXPIRED', 'DELETED_UNDER_POLICY');

-- CreateEnum
CREATE TYPE "KnowledgeApprovalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "KnowledgeUsageType" AS ENUM ('CONTEXTUAL_RELIABILITY_INITIALIZATION', 'CONTEXTUAL_EFFECT_MODIFIER', 'DEPENDENCY_PATTERN', 'CALIBRATION_PARAMETER', 'LEARNING_ELIGIBILITY');

-- CreateEnum
CREATE TYPE "SnapshotType" AS ENUM ('SCHEDULED_OPERATIONAL', 'EVENT_ENRICHED', 'ESTIMATE_OUTCOME', 'SAFE_ABSTENTION_OUTCOME', 'VALIDATION_REFERENCE', 'RETROSPECTIVE_ESTIMATE', 'QUARANTINE_REVIEW', 'CAMERA_QUALITY', 'MODEL_ERROR_ANALYSIS', 'RESEARCH_SAMPLE');

-- CreateEnum
CREATE TYPE "SnapshotLabelOrigin" AS ENUM ('AMEF_OPERATIONAL_ESTIMATE', 'AMEF_RETROSPECTIVE_ESTIMATE', 'AMEF_SAFE_ABSTENTION', 'VALIDATION_REFERENCE_EVIDENCE', 'HUMAN_FRAME_ANNOTATION', 'INDEPENDENT_FIELD_REFERENCE', 'CONTROLLED_TEST_FIXTURE', 'EXTERNAL_GROUND_TRUTH_IMPORT', 'UNKNOWN_LABEL_ORIGIN');

-- CreateEnum
CREATE TYPE "SnapshotEligibilityOutcome" AS ENUM ('ELIGIBLE', 'ELIGIBLE_WITH_LIMITATIONS', 'NOT_ELIGIBLE', 'ELIGIBILITY_TECHNICAL_FAILURE');

-- CreateEnum
CREATE TYPE "DatasetQualityClass" AS ENUM ('Q1_INDEPENDENT_CONTROLLED_REFERENCE', 'Q2_VALIDATED_HIGH_CONFIDENCE', 'Q3_OPERATIONAL_ESTIMATE_WITH_STRONG_SUPPORT', 'Q4_OPERATIONAL_ESTIMATE_WITH_LIMITATIONS', 'Q5_SAFE_ABSTENTION_OR_UNCERTAINTY', 'Q6_INELIGIBLE_OR_RESEARCH_ONLY');

-- CreateEnum
CREATE TYPE "DatasetVersionLifecycle" AS ENUM ('DRAFT', 'ASSEMBLING', 'UNDER_REVIEW', 'FROZEN', 'RELEASED', 'SUPERSEDED', 'WITHDRAWN', 'RETIRED', 'DELETED_UNDER_POLICY');

-- CreateEnum
CREATE TYPE "DatasetSplitType" AS ENUM ('TRAIN', 'VALIDATION', 'TEST', 'HOLDOUT', 'RESEARCH_ONLY', 'UNASSIGNED');

-- CreateEnum
CREATE TYPE "DatasetExportFormat" AS ENUM ('JSONL', 'CSV', 'ZIP', 'COCO_PLACEHOLDER', 'PARKEASE_SNAPSHOT_PACKAGE');

-- CreateEnum
CREATE TYPE "DatasetExportStatus" AS ENUM ('PENDING', 'RUNNING', 'COMPLETED', 'FAILED_TECHNICALLY');

-- CreateEnum
CREATE TYPE "DatasetWithdrawalStatus" AS ENUM ('REQUESTED', 'APPROVED', 'REJECTED', 'APPLIED');

-- CreateEnum
CREATE TYPE "TraceProjectionStatus" AS ENUM ('PENDING', 'READY', 'PARTIAL', 'FAILED');

-- CreateEnum
CREATE TYPE "ReplayType" AS ENUM ('EXACT', 'ANALYTICAL');

-- CreateEnum
CREATE TYPE "ReplayStatus" AS ENUM ('PENDING', 'ASSEMBLING_BASIS', 'VERIFYING_INTEGRITY', 'RUNNING', 'COMPLETED_MATCH', 'COMPLETED_DIFFERENT', 'COMPLETED_WITH_LIMITATIONS', 'FAILED_TECHNICALLY', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ReplayOutcomeType" AS ENUM ('HISTORICAL_ESTIMATE', 'HISTORICAL_SAFE_ABSTENTION', 'NON_OPERATIONAL_ANALYTICAL_RESULT', 'TECHNICAL_FAILURE');

-- CreateEnum
CREATE TYPE "AuditVerificationStatus" AS ENUM ('VERIFIED', 'MISSING_LINK', 'HASH_MISMATCH', 'EMPTY_CHAIN', 'FAILED_TECHNICALLY');

-- CreateEnum
CREATE TYPE "AnalyticsExecutionStatus" AS ENUM ('PENDING', 'RUNNING', 'COMPLETED', 'COMPLETED_WITH_LIMITATIONS', 'FAILED_TECHNICALLY', 'CANCELLED');

-- CreateEnum
CREATE TYPE "AnalyticsExportFormat" AS ENUM ('CSV', 'JSON', 'JSONL', 'PARQUET', 'CHART_READY', 'RESEARCH_MANIFEST');

-- CreateEnum
CREATE TYPE "ConformanceOutcome" AS ENUM ('PASS', 'FAIL', 'NOT_APPLICABLE', 'ERROR', 'WAIVED');

-- CreateEnum
CREATE TYPE "ConformanceProfile" AS ENUM ('CORE_AMEF', 'PARKEASE_DOMAIN_PROFILE', 'SECURITY_BASELINE', 'PRIVACY_BASELINE', 'DATASET_BASELINE', 'MODEL_DEPLOYMENT_BASELINE', 'DOCKER_RELEASE_BASELINE');

-- CreateEnum
CREATE TYPE "GoldenScenarioRunStatus" AS ENUM ('PENDING', 'RUNNING', 'PASSED', 'FAILED', 'ERROR', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ReleaseGateStatus" AS ENUM ('PASS', 'PASS_WITH_WARNINGS', 'FAIL', 'ERROR');

-- CreateEnum
CREATE TYPE "PrivacyRequestType" AS ENUM ('ACCESS_EXPORT', 'CORRECTION', 'ACCOUNT_DISABLE', 'DELETION', 'PROCESSING_RESTRICTION', 'RETENTION_HOLD');

-- CreateEnum
CREATE TYPE "PrivacyRequestStatus" AS ENUM ('SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'COMPLETED', 'FAILED_TECHNICALLY');

-- CreateEnum
CREATE TYPE "RetentionAction" AS ENUM ('REDACT', 'PSEUDONYMIZE', 'DELETE', 'RETAIN', 'HOLD');

-- CreateEnum
CREATE TYPE "ReleaseBaselineStatus" AS ENUM ('DRAFT', 'UNDER_REVIEW', 'APPROVED', 'DEPLOYED', 'ROLLED_BACK', 'REJECTED');

-- CreateTable
CREATE TABLE "tenant" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "tenant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "display_name" TEXT NOT NULL,
    "password_hash" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "disabled_at" TIMESTAMPTZ(3),
    "last_login_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "role" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permission" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "permission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_role" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "role_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "role_permission" (
    "id" UUID NOT NULL,
    "role_id" UUID NOT NULL,
    "permission_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "role_permission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revoked_at" TIMESTAMPTZ(3),

    CONSTRAINT "session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "service_actor" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "api_key_hash" TEXT,
    "scopes" TEXT[],
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "service_actor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "facility" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Jakarta',
    "address" TEXT,
    "geographic_centre" JSONB,
    "lifecycle_status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "disabled_at" TIMESTAMPTZ(3),
    "created_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "facility_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "parking_zone" (
    "id" UUID NOT NULL,
    "facility_id" UUID NOT NULL,
    "stable_key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "lifecycle_status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "retired_at" TIMESTAMPTZ(3),
    "created_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "parking_zone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "zone_version" (
    "id" UUID NOT NULL,
    "zone_id" UUID NOT NULL,
    "version_number" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "geometry" JSONB NOT NULL,
    "geometry_type" TEXT NOT NULL,
    "floor_or_level" TEXT,
    "access_notes" TEXT,
    "supported_vehicle_classes" TEXT[],
    "lifecycle" TEXT NOT NULL DEFAULT 'DRAFT',
    "approved_at" TIMESTAMPTZ(3),
    "approved_by" UUID,
    "activated_at" TIMESTAMPTZ(3),
    "effective_from" TIMESTAMPTZ(3) NOT NULL,
    "effective_until" TIMESTAMPTZ(3),
    "recorded_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "zone_version_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "zone_capacity_version" (
    "id" UUID NOT NULL,
    "zone_id" UUID NOT NULL,
    "zone_version_id" UUID NOT NULL,
    "version_number" INTEGER NOT NULL,
    "capacity" DECIMAL(12,3) NOT NULL,
    "capacity_unit" TEXT NOT NULL DEFAULT 'SLOT',
    "supported_vehicle_classes" TEXT[],
    "source" TEXT NOT NULL,
    "lifecycle" TEXT NOT NULL DEFAULT 'DRAFT',
    "approved_at" TIMESTAMPTZ(3),
    "approved_by" UUID,
    "effective_from" TIMESTAMPTZ(3) NOT NULL,
    "effective_until" TIMESTAMPTZ(3),
    "recorded_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "activated_at" TIMESTAMPTZ(3),
    "created_by" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "zone_capacity_version_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "operational_mode_record" (
    "id" UUID NOT NULL,
    "zone_id" UUID NOT NULL,
    "mode" TEXT NOT NULL,
    "lifecycle" TEXT NOT NULL DEFAULT 'SCHEDULED',
    "effective_from" TIMESTAMPTZ(3) NOT NULL,
    "effective_until" TIMESTAMPTZ(3),
    "source_authority" TEXT NOT NULL,
    "reason_code" TEXT NOT NULL,
    "notes" TEXT,
    "created_by" UUID,
    "approved_at" TIMESTAMPTZ(3),
    "approved_by" UUID,
    "recorded_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "activated_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "operational_mode_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "producer" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "producer_type" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "producer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "producer_registration" (
    "id" UUID NOT NULL,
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

-- CreateTable
CREATE TABLE "producer_credential_reference" (
    "id" UUID NOT NULL,
    "producer_id" UUID NOT NULL,
    "credential_type" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "issued_at" TIMESTAMPTZ(3),
    "expires_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "producer_credential_reference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "producer_scope" (
    "id" UUID NOT NULL,
    "producer_id" UUID NOT NULL,
    "scope_type" TEXT NOT NULL,
    "scope_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "producer_scope_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "artifact" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "producer_id" UUID NOT NULL,
    "facility_id" UUID,
    "zone_id" UUID,
    "camera_id" UUID,
    "privacy_class" TEXT NOT NULL DEFAULT 'PRIVATE',
    "retention_status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "artifact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "artifact_version" (
    "id" UUID NOT NULL,
    "artifact_id" UUID NOT NULL,
    "version_number" INTEGER NOT NULL,
    "media_type" TEXT NOT NULL,
    "size_bytes" BIGINT NOT NULL,
    "content_hash" TEXT NOT NULL,
    "capture_time" TIMESTAMPTZ(3) NOT NULL,
    "upload_time" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "transformation_lineage" JSONB,
    "availability" "ArtifactAvailability" NOT NULL DEFAULT 'PENDING_UPLOAD',
    "source_capture_time" TIMESTAMPTZ(3),
    "corrected_capture_time" TIMESTAMPTZ(3),
    "clock_quality" TEXT,
    "clock_correction_method" TEXT,
    "clock_correction_reason" TEXT,
    "coverage" JSONB,
    "field_of_view" JSONB,
    "encryption_state" TEXT NOT NULL DEFAULT 'SERVER_SIDE',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "artifact_version_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "artifact_storage_reference" (
    "id" UUID NOT NULL,
    "artifact_version_id" UUID NOT NULL,
    "bucket" TEXT NOT NULL,
    "object_key" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "artifact_storage_reference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "artifact_transformation" (
    "id" UUID NOT NULL,
    "source_artifact_version_id" UUID NOT NULL,
    "target_artifact_version_id" UUID NOT NULL,
    "transformation_type" TEXT NOT NULL,
    "parameters" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "artifact_transformation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "observation" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "producer_id" UUID NOT NULL,
    "producer_registration_id" UUID NOT NULL,
    "observation_mode" TEXT NOT NULL,
    "original_representation" JSONB NOT NULL,
    "schema_version" TEXT NOT NULL,
    "represented_time" TIMESTAMPTZ(3) NOT NULL,
    "represented_time_precision" TEXT NOT NULL,
    "represented_time_uncertainty" DECIMAL(12,3),
    "submitted_time" TIMESTAMPTZ(3) NOT NULL,
    "received_time" TIMESTAMPTZ(3) NOT NULL,
    "recorded_time" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "purpose_hints" TEXT[],
    "lifecycle" TEXT NOT NULL DEFAULT 'RECORDED',
    "correlation_id" TEXT,
    "causation_id" TEXT,
    "request_id" TEXT,
    "integrity_hash" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "observation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "observation_claim" (
    "id" UUID NOT NULL,
    "observation_id" UUID NOT NULL,
    "claim_type" TEXT NOT NULL,
    "original_value" JSONB NOT NULL,
    "normalized_value" JSONB,
    "unit" TEXT,
    "target_assertion_id" UUID,
    "represented_time" TIMESTAMPTZ(3) NOT NULL,
    "producer_confidence" DECIMAL(6,5),
    "uncertainty" JSONB,
    "provenance" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "observation_claim_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "observation_correction_relation" (
    "id" UUID NOT NULL,
    "original_observation_id" UUID NOT NULL,
    "correction_observation_id" UUID NOT NULL,
    "reason_code" TEXT NOT NULL,
    "corrected_field_mapping" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "observation_correction_relation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "observation_withdrawal" (
    "id" UUID NOT NULL,
    "observation_id" UUID NOT NULL,
    "actor_user_id" UUID NOT NULL,
    "reason_code" TEXT NOT NULL,
    "notes" TEXT,
    "withdrawn_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "observation_withdrawal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "observation_exposure" (
    "id" UUID NOT NULL,
    "observation_id" UUID NOT NULL,
    "exposure_type" TEXT NOT NULL,
    "exposed_value" JSONB,
    "blindness_state" TEXT,
    "recorded_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "observation_exposure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "observation_target_assertion" (
    "id" UUID NOT NULL,
    "observation_id" UUID NOT NULL,
    "facility_id" UUID,
    "zone_id" UUID,
    "assertion_type" TEXT NOT NULL,
    "asserted_value" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "observation_target_assertion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "observation_submission" (
    "id" UUID NOT NULL,
    "observation_id" UUID NOT NULL,
    "idempotency_key" TEXT NOT NULL,
    "actor_user_id" UUID NOT NULL,
    "payload_hash" TEXT NOT NULL,
    "media_type" TEXT NOT NULL,
    "payload_size" INTEGER NOT NULL,
    "remote_address" TEXT,
    "user_agent" TEXT,
    "submitted_at" TIMESTAMPTZ(3) NOT NULL,
    "received_at" TIMESTAMPTZ(3) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "observation_submission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "observation_artifact_reference" (
    "id" UUID NOT NULL,
    "observation_id" UUID NOT NULL,
    "artifact_id" UUID NOT NULL,
    "purpose" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "observation_artifact_reference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contributor_geofence_assessment" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "actor_user_id" UUID NOT NULL,
    "facility_id" UUID,
    "zone_id" UUID,
    "observation_id" UUID,
    "result" TEXT NOT NULL,
    "association_method" TEXT NOT NULL,
    "accuracy_meters" DECIMAL(12,3),
    "distance_to_boundary_m" DECIMAL(12,3),
    "permission_state" TEXT,
    "precision_class" TEXT,
    "evaluated_at" TIMESTAMPTZ(3) NOT NULL,
    "coordinates_retained" BOOLEAN NOT NULL DEFAULT false,
    "limitation_codes" TEXT[],
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contributor_geofence_assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contributor_safety_assessment" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "actor_user_id" UUID NOT NULL,
    "observation_id" UUID,
    "decision" TEXT NOT NULL,
    "motion_state" TEXT,
    "speed_mps" DECIMAL(10,3),
    "source" TEXT NOT NULL,
    "limitation_codes" TEXT[],
    "assessed_at" TIMESTAMPTZ(3) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contributor_safety_assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "qualification_episode" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "observation_id" UUID NOT NULL,
    "purpose" TEXT NOT NULL,
    "method_version" TEXT NOT NULL,
    "configuration_bundle_id" UUID,
    "status" TEXT NOT NULL DEFAULT 'CREATED',
    "started_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ(3),
    "correlation_id" TEXT,
    "causation_id" TEXT,
    "created_by" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "qualification_episode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "qualification_record" (
    "id" UUID NOT NULL,
    "episode_id" UUID NOT NULL,
    "observation_id" UUID NOT NULL,
    "claim_id" UUID NOT NULL,
    "purpose" TEXT NOT NULL,
    "facility_id" UUID,
    "zone_id" UUID,
    "method_version" TEXT NOT NULL,
    "configuration_bundle_id" UUID NOT NULL,
    "outcome" TEXT NOT NULL,
    "reasons" TEXT[],
    "started_at" TIMESTAMPTZ(3) NOT NULL,
    "completed_at" TIMESTAMPTZ(3) NOT NULL,
    "correlation_id" TEXT,
    "causation_id" TEXT,
    "integrity_hash" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "qualification_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "qualification_limitation" (
    "id" UUID NOT NULL,
    "qualification_record_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "details" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "qualification_limitation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "qualification_rule_execution" (
    "id" UUID NOT NULL,
    "qualification_record_id" UUID NOT NULL,
    "rule_code" TEXT NOT NULL,
    "rule_version" TEXT NOT NULL,
    "outcome" TEXT NOT NULL,
    "reason_code" TEXT,
    "details" JSONB,
    "executed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "qualification_rule_execution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "qualification_purpose" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "qualification_purpose_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "qualification_technical_failure" (
    "id" UUID NOT NULL,
    "episode_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "details" JSONB,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "qualification_technical_failure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evidence" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "observation_id" UUID NOT NULL,
    "claim_id" UUID NOT NULL,
    "qualification_record_id" UUID NOT NULL,
    "purpose" TEXT NOT NULL,
    "qualified_semantics" TEXT NOT NULL,
    "normalized_value" JSONB,
    "unit" TEXT,
    "facility_id" UUID,
    "zone_id" UUID,
    "zone_version_id" UUID,
    "represented_time" TIMESTAMPTZ(3) NOT NULL,
    "time_precision" TEXT NOT NULL,
    "time_uncertainty" DECIMAL(12,3),
    "spatial_coverage" JSONB,
    "coverage_type" TEXT,
    "producer_id" UUID NOT NULL,
    "observation_mode" TEXT NOT NULL,
    "producer_confidence" DECIMAL(6,5),
    "uncertainty" JSONB,
    "limitations" JSONB,
    "established_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lifecycle" TEXT NOT NULL DEFAULT 'ESTABLISHED',
    "integrity_hash" TEXT NOT NULL,

    CONSTRAINT "evidence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evidence_artifact_reference" (
    "id" UUID NOT NULL,
    "evidence_id" UUID NOT NULL,
    "artifact_id" UUID NOT NULL,
    "purpose" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "evidence_artifact_reference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evidence_supersession_relation" (
    "id" UUID NOT NULL,
    "superseding_evidence_id" UUID NOT NULL,
    "superseded_evidence_id" UUID NOT NULL,
    "reason_code" TEXT NOT NULL,
    "created_by" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "evidence_supersession_relation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evidence_redaction" (
    "id" UUID NOT NULL,
    "evidence_id" UUID NOT NULL,
    "reason_code" TEXT NOT NULL,
    "redacted_fields" TEXT[],
    "notes" TEXT,
    "actor_user_id" UUID NOT NULL,
    "redacted_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "evidence_redaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evaluation_context" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "facility_id" UUID,
    "zone_id" UUID,
    "zone_version_id" UUID,
    "purpose" TEXT NOT NULL,
    "reference_time" TIMESTAMPTZ(3) NOT NULL,
    "configuration_bundle_id" UUID NOT NULL,
    "current_context_snapshot" JSONB NOT NULL,
    "method_versions" JSONB NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'CREATED',
    "created_by" UUID,
    "correlation_id" TEXT,
    "causation_id" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "started_at" TIMESTAMPTZ(3),
    "completed_at" TIMESTAMPTZ(3),

    CONSTRAINT "evaluation_context_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evaluation_result" (
    "id" UUID NOT NULL,
    "context_id" UUID NOT NULL,
    "evidence_id" UUID NOT NULL,
    "status" TEXT NOT NULL,
    "age_milliseconds" BIGINT NOT NULL,
    "freshness_value" DECIMAL(8,7) NOT NULL,
    "temporal_relevance" DECIMAL(8,7) NOT NULL,
    "spatial_relevance" DECIMAL(8,7) NOT NULL,
    "contextual_reliability" DECIMAL(8,7) NOT NULL,
    "uncertainty_adjustment" DECIMAL(8,7) NOT NULL,
    "potential_influence" DECIMAL(8,7) NOT NULL,
    "target_relevant" BOOLEAN NOT NULL,
    "zone_version_match" BOOLEAN,
    "coverage_fraction" DECIMAL(8,7),
    "coverage_type" TEXT,
    "vehicle_class_compatible" BOOLEAN NOT NULL DEFAULT true,
    "purpose_compatible" BOOLEAN NOT NULL DEFAULT true,
    "operational_mode_context" JSONB,
    "producer_confidence" DECIMAL(8,7),
    "reasons" TEXT[],
    "method_version" TEXT NOT NULL,
    "integrity_hash" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "evaluation_result_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evaluation_factor" (
    "id" UUID NOT NULL,
    "result_id" UUID NOT NULL,
    "factor_code" TEXT NOT NULL,
    "value" DECIMAL(8,7) NOT NULL,
    "basis" JSONB,
    "method" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "evaluation_factor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evaluation_limitation" (
    "id" UUID NOT NULL,
    "result_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "details" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "evaluation_limitation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "freshness_assessment" (
    "id" UUID NOT NULL,
    "result_id" UUID NOT NULL,
    "age_milliseconds" BIGINT NOT NULL,
    "value" DECIMAL(8,7) NOT NULL,
    "decay_function" TEXT NOT NULL,
    "very_fresh_ms" BIGINT NOT NULL,
    "horizon_ms" BIGINT NOT NULL,
    "anomaly_code" TEXT,
    "basis" JSONB,

    CONSTRAINT "freshness_assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contextual_reliability_assessment" (
    "id" UUID NOT NULL,
    "result_id" UUID NOT NULL,
    "value" DECIMAL(8,7) NOT NULL,
    "basis" JSONB NOT NULL,
    "method" TEXT NOT NULL,
    "limitations" TEXT[],

    CONSTRAINT "contextual_reliability_assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "potential_influence_assessment" (
    "id" UUID NOT NULL,
    "result_id" UUID NOT NULL,
    "freshness" DECIMAL(8,7) NOT NULL,
    "temporal" DECIMAL(8,7) NOT NULL,
    "spatial" DECIMAL(8,7) NOT NULL,
    "reliability" DECIMAL(8,7) NOT NULL,
    "uncertainty" DECIMAL(8,7) NOT NULL,
    "value" DECIMAL(8,7) NOT NULL,
    "formula" TEXT NOT NULL,

    CONSTRAINT "potential_influence_assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evaluation_technical_failure" (
    "id" UUID NOT NULL,
    "context_id" UUID NOT NULL,
    "evidence_id" UUID,
    "code" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "details" JSONB,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "evaluation_technical_failure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "knowledge_usage_reference" (
    "id" UUID NOT NULL,
    "result_id" UUID NOT NULL,
    "knowledge_reference" TEXT NOT NULL,
    "usage_purpose" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "knowledge_usage_reference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "comparability_assessment" (
    "id" UUID NOT NULL,
    "context_id" UUID NOT NULL,
    "left_result_id" UUID NOT NULL,
    "right_result_id" UUID NOT NULL,
    "outcome" TEXT NOT NULL,
    "same_facility" BOOLEAN NOT NULL,
    "same_zone" BOOLEAN NOT NULL,
    "zone_version_compatible" BOOLEAN NOT NULL,
    "represented_time_delta_ms" BIGINT NOT NULL,
    "coverage_compatible" BOOLEAN NOT NULL,
    "units_compatible" BOOLEAN NOT NULL,
    "vehicle_classes_compatible" BOOLEAN NOT NULL,
    "purpose_compatible" BOOLEAN NOT NULL,
    "semantics_compatible" BOOLEAN NOT NULL,
    "reasons" TEXT[],
    "method_version" TEXT NOT NULL,
    "integrity_hash" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "comparability_assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conflict_relation" (
    "id" UUID NOT NULL,
    "context_id" UUID NOT NULL,
    "comparability_id" UUID NOT NULL,
    "left_evidence_id" UUID NOT NULL,
    "right_evidence_id" UUID NOT NULL,
    "severity" TEXT NOT NULL,
    "basis" JSONB NOT NULL,
    "method_version" TEXT NOT NULL,
    "limitations" TEXT[],
    "integrity_hash" TEXT NOT NULL,
    "established_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "conflict_relation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conflict_assessment" (
    "id" UUID NOT NULL,
    "relation_id" UUID NOT NULL,
    "factor_code" TEXT NOT NULL,
    "value" DECIMAL(10,7),
    "details" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "conflict_assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dependency_relation" (
    "id" UUID NOT NULL,
    "context_id" UUID NOT NULL,
    "left_evidence_id" UUID NOT NULL,
    "right_evidence_id" UUID NOT NULL,
    "dependency_type" TEXT NOT NULL,
    "confidence" DECIMAL(8,7) NOT NULL,
    "basis" JSONB NOT NULL,
    "source_records" JSONB NOT NULL,
    "method_version" TEXT NOT NULL,
    "limitations" TEXT[],
    "information_group_key" TEXT NOT NULL,
    "integrity_hash" TEXT NOT NULL,
    "established_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dependency_relation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dependency_assessment" (
    "id" UUID NOT NULL,
    "relation_id" UUID NOT NULL,
    "factor_code" TEXT NOT NULL,
    "value" DECIMAL(8,7),
    "details" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dependency_assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "information_origin" (
    "id" UUID NOT NULL,
    "evidence_id" UUID NOT NULL,
    "origin_type" TEXT NOT NULL,
    "origin_reference" TEXT NOT NULL,
    "confidence" DECIMAL(8,7) NOT NULL,
    "basis" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "information_origin_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exposure_relation" (
    "id" UUID NOT NULL,
    "evidence_id" UUID NOT NULL,
    "exposure_type" TEXT NOT NULL,
    "exposed_reference" TEXT,
    "confidence" DECIMAL(8,7) NOT NULL,
    "basis" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exposure_relation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "configuration_item" (
    "id" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'GENERAL',
    "description" TEXT,
    "data_type" TEXT NOT NULL,
    "required" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "configuration_item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "configuration_version" (
    "id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "version_number" INTEGER NOT NULL,
    "value" JSONB NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "scope_type" TEXT NOT NULL DEFAULT 'GLOBAL',
    "scope_id" TEXT,
    "environment" TEXT,
    "process" TEXT,
    "purpose" TEXT,
    "source_class" TEXT,
    "validation_state" TEXT NOT NULL DEFAULT 'NOT_VALIDATED',
    "validation_result" JSONB,
    "submitted_at" TIMESTAMPTZ(3),
    "rejected_at" TIMESTAMPTZ(3),
    "rejected_by" UUID,
    "rejection_reason" TEXT,
    "scheduled_at" TIMESTAMPTZ(3),
    "activated_at" TIMESTAMPTZ(3),
    "superseded_at" TIMESTAMPTZ(3),
    "rolled_back_at" TIMESTAMPTZ(3),
    "retired_at" TIMESTAMPTZ(3),
    "created_by" UUID,
    "effective_from" TIMESTAMPTZ(3) NOT NULL,
    "effective_until" TIMESTAMPTZ(3),
    "recorded_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approved_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "configuration_version_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "configuration_approval" (
    "id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "approver_id" UUID,
    "decision" TEXT NOT NULL,
    "reason" TEXT,
    "approved_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "configuration_approval_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "configuration_activation" (
    "id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "activated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deactivated_at" TIMESTAMPTZ(3),

    CONSTRAINT "configuration_activation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "configuration_bundle" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'FROZEN',
    "target_scope_type" TEXT NOT NULL DEFAULT 'GLOBAL',
    "target_scope_id" TEXT,
    "process" TEXT,
    "purpose" TEXT,
    "reference_time" TIMESTAMPTZ(3) NOT NULL,
    "environment" TEXT NOT NULL,
    "resolution_order" JSONB NOT NULL,
    "content_hash" TEXT NOT NULL,
    "frozen_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "configuration_bundle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "configuration_bundle_entry" (
    "id" UUID NOT NULL,
    "bundle_id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "item_key" TEXT NOT NULL,
    "scope_type" TEXT NOT NULL,
    "precedence" INTEGER NOT NULL,
    "resolution_reason" TEXT NOT NULL,
    "effective_from" TIMESTAMPTZ(3) NOT NULL,
    "effective_until" TIMESTAMPTZ(3),
    "value_snapshot" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "configuration_bundle_entry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_event" (
    "id" UUID NOT NULL,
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

-- CreateTable
CREATE TABLE "system_metadata" (
    "id" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "system_metadata_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "migration_marker" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "applied_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "migration_marker_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "outbox_event" (
    "id" UUID NOT NULL,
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

-- CreateTable
CREATE TABLE "outbox_delivery_attempt" (
    "id" UUID NOT NULL,
    "outbox_event_id" UUID NOT NULL,
    "attempt_number" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "error" TEXT,
    "attempted_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "outbox_delivery_attempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "idempotency_record" (
    "id" UUID NOT NULL,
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

-- CreateTable
CREATE TABLE "reasoning_episode" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "facility_id" UUID,
    "zone_id" UUID,
    "zone_version_id" UUID,
    "purpose" TEXT NOT NULL,
    "reference_time" TIMESTAMPTZ(3) NOT NULL,
    "configuration_bundle_id" UUID NOT NULL,
    "evaluation_context_id" UUID,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "method_version" TEXT NOT NULL,
    "created_by" UUID,
    "correlation_id" TEXT,
    "causation_id" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "assembled_at" TIMESTAMPTZ(3),
    "frozen_at" TIMESTAMPTZ(3),
    "calculated_at" TIMESTAMPTZ(3),

    CONSTRAINT "reasoning_episode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reasoning_basis_snapshot" (
    "id" UUID NOT NULL,
    "episode_id" UUID NOT NULL,
    "evidence_ids" UUID[],
    "evaluation_result_ids" UUID[],
    "dependency_relation_ids" UUID[],
    "conflict_relation_ids" UUID[],
    "configuration_bundle_hash" TEXT NOT NULL,
    "content_hash" TEXT NOT NULL,
    "frozen_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "reasoning_basis_snapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "current_evidence_membership" (
    "id" UUID NOT NULL,
    "episode_id" UUID NOT NULL,
    "evidence_id" UUID NOT NULL,
    "evaluation_result_id" UUID,
    "membership" TEXT NOT NULL,
    "reason_code" TEXT NOT NULL,
    "limitations" TEXT[],
    "decided_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "current_evidence_membership_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evidence_exclusion" (
    "id" UUID NOT NULL,
    "episode_id" UUID NOT NULL,
    "evidence_id" UUID NOT NULL,
    "reason_code" TEXT NOT NULL,
    "details" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "evidence_exclusion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dependency_group" (
    "id" UUID NOT NULL,
    "episode_id" UUID NOT NULL,
    "group_key" TEXT NOT NULL,
    "group_type" TEXT NOT NULL,
    "cap" DECIMAL(10,8) NOT NULL,
    "method_version" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dependency_group_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dependency_group_membership" (
    "id" UUID NOT NULL,
    "group_id" UUID NOT NULL,
    "evidence_id" UUID NOT NULL,
    "basis" JSONB,

    CONSTRAINT "dependency_group_membership_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evidence_support_vector" (
    "id" UUID NOT NULL,
    "episode_id" UUID NOT NULL,
    "evidence_id" UUID NOT NULL,
    "s1" DECIMAL(10,8) NOT NULL,
    "s2" DECIMAL(10,8) NOT NULL,
    "s3" DECIMAL(10,8) NOT NULL,
    "s4" DECIMAL(10,8) NOT NULL,
    "translation_method" TEXT NOT NULL,
    "basis" JSONB,
    "integrity_hash" TEXT NOT NULL,

    CONSTRAINT "evidence_support_vector_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "effective_contribution" (
    "id" UUID NOT NULL,
    "episode_id" UUID NOT NULL,
    "evidence_id" UUID NOT NULL,
    "evaluation_result_id" UUID NOT NULL,
    "dependency_group_id" UUID NOT NULL,
    "potential_influence" DECIMAL(10,8) NOT NULL,
    "dependency_adjustment" DECIMAL(10,8) NOT NULL,
    "redundancy_adjustment" DECIMAL(10,8) NOT NULL,
    "conflict_adjustment" DECIMAL(10,8) NOT NULL,
    "coverage_adjustment" DECIMAL(10,8) NOT NULL,
    "final_value" DECIMAL(10,8) NOT NULL,
    "reasons" TEXT[],
    "method_version" TEXT NOT NULL,

    CONSTRAINT "effective_contribution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candidate_state_aggregate_support" (
    "id" UUID NOT NULL,
    "episode_id" UUID NOT NULL,
    "state" TEXT NOT NULL,
    "value" DECIMAL(14,10) NOT NULL,

    CONSTRAINT "candidate_state_aggregate_support_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candidate_state_normalized_support" (
    "id" UUID NOT NULL,
    "episode_id" UUID NOT NULL,
    "state" TEXT NOT NULL,
    "value" DECIMAL(14,10) NOT NULL,

    CONSTRAINT "candidate_state_normalized_support_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reasoning_diagnostic" (
    "id" UUID NOT NULL,
    "episode_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "value" JSONB,
    "details" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reasoning_diagnostic_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sufficiency_result" (
    "id" UUID NOT NULL,
    "episode_id" UUID NOT NULL,
    "outcome" TEXT NOT NULL,
    "assessment_path" TEXT NOT NULL,
    "total_contribution" DECIMAL(12,8) NOT NULL,
    "effective_group_count" INTEGER NOT NULL,
    "top_state_support" DECIMAL(12,8),
    "support_margin" DECIMAL(12,8),
    "normalized_entropy" DECIMAL(12,8),
    "adequate_zone_coverage" BOOLEAN NOT NULL,
    "hard_fail" BOOLEAN NOT NULL,
    "limitations" TEXT[],
    "method_version" TEXT NOT NULL,
    "assessed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "integrity_hash" TEXT NOT NULL,

    CONSTRAINT "sufficiency_result_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sufficiency_criterion_result" (
    "id" UUID NOT NULL,
    "result_id" UUID NOT NULL,
    "criterion_code" TEXT NOT NULL,
    "threshold" JSONB,
    "actual_value" JSONB,
    "passed" BOOLEAN NOT NULL,
    "hard_fail" BOOLEAN NOT NULL DEFAULT false,
    "reason_code" TEXT,
    "configuration_item_key" TEXT,
    "configuration_version_id" UUID,
    "configuration_snapshot" JSONB,

    CONSTRAINT "sufficiency_criterion_result_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sufficiency_reason" (
    "id" UUID NOT NULL,
    "result_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "details" JSONB,

    CONSTRAINT "sufficiency_reason_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "single_source_fallback_assessment" (
    "id" UUID NOT NULL,
    "result_id" UUID NOT NULL,
    "permitted" BOOLEAN NOT NULL,
    "passed" BOOLEAN NOT NULL,
    "producer_class" TEXT,
    "age_seconds" DECIMAL(12,3),
    "contextual_reliability" DECIMAL(12,8),
    "top_state_support" DECIMAL(12,8),
    "normalized_entropy" DECIMAL(12,8),
    "full_zone_coverage" BOOLEAN NOT NULL DEFAULT false,
    "severe_conflict_absent" BOOLEAN NOT NULL DEFAULT false,
    "integrity_anomaly_absent" BOOLEAN NOT NULL DEFAULT false,
    "reasons" TEXT[],

    CONSTRAINT "single_source_fallback_assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sufficiency_technical_failure" (
    "id" UUID NOT NULL,
    "result_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "details" JSONB,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sufficiency_technical_failure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reasoning_official_outcome" (
    "id" UUID NOT NULL,
    "episode_id" UUID NOT NULL,
    "outcome_type" TEXT NOT NULL,
    "produced_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "integrity_hash" TEXT NOT NULL,

    CONSTRAINT "reasoning_official_outcome_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "estimate" (
    "id" UUID NOT NULL,
    "official_outcome_id" UUID NOT NULL,
    "reasoning_episode_id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "facility_id" UUID,
    "zone_id" UUID,
    "zone_version_id" UUID,
    "reference_time" TIMESTAMPTZ(3) NOT NULL,
    "candidate_state" TEXT NOT NULL,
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
    "reasons" TEXT[],
    "limitations" TEXT[],
    "configuration_bundle_id" UUID NOT NULL,
    "method_versions" JSONB NOT NULL,
    "knowledge_usage_references" JSONB NOT NULL,
    "produced_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "integrity_hash" TEXT NOT NULL,
    "lifecycle" TEXT NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT "estimate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "safe_abstention" (
    "id" UUID NOT NULL,
    "official_outcome_id" UUID NOT NULL,
    "reasoning_episode_id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "facility_id" UUID,
    "zone_id" UUID,
    "zone_version_id" UUID,
    "reference_time" TIMESTAMPTZ(3) NOT NULL,
    "insufficiency_reasons" TEXT[],
    "supporting_diagnostics" JSONB NOT NULL,
    "configuration_bundle_id" UUID NOT NULL,
    "produced_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "integrity_hash" TEXT NOT NULL,
    "lifecycle" TEXT NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT "safe_abstention_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reasoning_technical_failure" (
    "id" UUID NOT NULL,
    "episode_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "details" JSONB,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reasoning_technical_failure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "processing_windows" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "facility_id" UUID,
    "zone_id" UUID NOT NULL,
    "zone_version_id" UUID,
    "window_start" TIMESTAMPTZ(3) NOT NULL,
    "window_end" TIMESTAMPTZ(3) NOT NULL,
    "reference_time" TIMESTAMPTZ(3) NOT NULL,
    "evidence_cutoff" TIMESTAMPTZ(3) NOT NULL,
    "configuration_bundle_id" UUID NOT NULL,
    "operational_mode" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "closed_at" TIMESTAMPTZ(3),

    CONSTRAINT "processing_windows_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "operational_episodes" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "processing_window_id" UUID NOT NULL,
    "zone_id" UUID NOT NULL,
    "reference_time" TIMESTAMPTZ(3) NOT NULL,
    "reasoning_episode_id" UUID,
    "outcome_type" TEXT,
    "outcome_id" UUID,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "attempt_count" INTEGER NOT NULL DEFAULT 0,
    "started_at" TIMESTAMPTZ(3),
    "completed_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "operational_episodes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "operational_triggers" (
    "id" UUID NOT NULL,
    "operational_episode_id" UUID,
    "processing_window_id" UUID,
    "trigger_type" TEXT NOT NULL,
    "actor_id" UUID,
    "payload" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "operational_triggers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "operational_execution_steps" (
    "id" UUID NOT NULL,
    "operational_episode_id" UUID NOT NULL,
    "step_code" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "input_reference" JSONB,
    "output_reference" JSONB,
    "started_at" TIMESTAMPTZ(3) NOT NULL,
    "completed_at" TIMESTAMPTZ(3),
    "error_code" TEXT,
    "error_message" TEXT,

    CONSTRAINT "operational_execution_steps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "operational_retries" (
    "id" UUID NOT NULL,
    "operational_episode_id" UUID NOT NULL,
    "attempt" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "next_attempt_at" TIMESTAMPTZ(3),
    "started_at" TIMESTAMPTZ(3),
    "completed_at" TIMESTAMPTZ(3),
    "error_code" TEXT,
    "error_message" TEXT,
    "dead_lettered_at" TIMESTAMPTZ(3),

    CONSTRAINT "operational_retries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "operational_failures" (
    "id" UUID NOT NULL,
    "operational_episode_id" UUID NOT NULL,
    "step_code" TEXT,
    "code" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "technical" BOOLEAN NOT NULL DEFAULT true,
    "details" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "operational_failures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "late_arrival_assessments" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "processing_window_id" UUID NOT NULL,
    "evidence_id" UUID NOT NULL,
    "represented_time" TIMESTAMPTZ(3) NOT NULL,
    "available_time" TIMESTAMPTZ(3) NOT NULL,
    "cutoff" TIMESTAMPTZ(3) NOT NULL,
    "late_duration_ms" BIGINT NOT NULL,
    "current_eligible" BOOLEAN NOT NULL,
    "retrospective_eligible" BOOLEAN NOT NULL,
    "reason_code" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "late_arrival_assessments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "episode_locks" (
    "id" UUID NOT NULL,
    "lock_key" TEXT NOT NULL,
    "owner_id" TEXT NOT NULL,
    "acquired_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "heartbeat_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "released_at" TIMESTAMPTZ(3),

    CONSTRAINT "episode_locks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "worker_heartbeats" (
    "id" UUID NOT NULL,
    "worker_id" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "last_seen_at" TIMESTAMPTZ(3) NOT NULL,
    "details" JSONB,

    CONSTRAINT "worker_heartbeats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "publication_record" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "facility_id" UUID,
    "zone_id" UUID NOT NULL,
    "source_outcome_type" TEXT NOT NULL,
    "source_outcome_id" UUID NOT NULL,
    "reference_time" TIMESTAMPTZ(3) NOT NULL,
    "operational_mode" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PUBLISHED',
    "published_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "integrity_hash" TEXT NOT NULL,

    CONSTRAINT "publication_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "current_status_projection" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "facility_id" UUID,
    "zone_id" UUID NOT NULL,
    "canonical_outcome_type" TEXT NOT NULL,
    "presentation_status" TEXT NOT NULL,
    "candidate_state" TEXT,
    "candidate_state_label" TEXT,
    "reference_time" TIMESTAMPTZ(3),
    "confidence_category" TEXT,
    "confidence_score" DECIMAL(12,8),
    "reasons" TEXT[],
    "limitations" TEXT[],
    "operational_mode" TEXT NOT NULL,
    "source_outcome_id" UUID,
    "source_publication_id" UUID,
    "source_event_occurred_at" TIMESTAMPTZ(3),
    "projected_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "stale_at" TIMESTAMPTZ(3),
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "current_status_projection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "publication_attempt" (
    "id" UUID NOT NULL,
    "publication_record_id" UUID,
    "event_id" UUID,
    "attempt_number" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "started_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ(3),
    "error_code" TEXT,
    "error_message" TEXT,

    CONSTRAINT "publication_attempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projection_update" (
    "id" UUID NOT NULL,
    "zone_id" UUID NOT NULL,
    "publication_record_id" UUID,
    "previous_outcome_type" TEXT,
    "new_outcome_type" TEXT NOT NULL,
    "previous_reference_time" TIMESTAMPTZ(3),
    "new_reference_time" TIMESTAMPTZ(3),
    "action" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "projection_update_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "staleness_assessment" (
    "id" UUID NOT NULL,
    "zone_id" UUID NOT NULL,
    "projection_id" UUID NOT NULL,
    "reference_time" TIMESTAMPTZ(3),
    "assessed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "age_seconds" DECIMAL(16,3),
    "stale_after_seconds" INTEGER NOT NULL,
    "is_stale" BOOLEAN NOT NULL,
    "configuration_source" JSONB NOT NULL,

    CONSTRAINT "staleness_assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "publication_technical_failure" (
    "id" UUID NOT NULL,
    "tenant_id" UUID,
    "zone_id" UUID,
    "source_event_id" UUID,
    "code" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "details" JSONB,
    "retry_count" INTEGER NOT NULL DEFAULT 0,
    "next_attempt_at" TIMESTAMPTZ(3),
    "resolved_at" TIMESTAMPTZ(3),
    "occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "publication_technical_failure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "publication_inbox" (
    "id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "event_type" TEXT NOT NULL,
    "payload_hash" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PROCESSING',
    "received_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processed_at" TIMESTAMPTZ(3),

    CONSTRAINT "publication_inbox_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "camera" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "facility_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "lifecycle" "CameraLifecycle" NOT NULL DEFAULT 'DRAFT',
    "privacy_classification" TEXT NOT NULL DEFAULT 'RESTRICTED',
    "active_version_id" UUID,
    "producer_id" UUID,
    "created_by" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    "zoneVersionId" UUID,

    CONSTRAINT "camera_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "camera_version" (
    "id" UUID NOT NULL,
    "camera_id" UUID NOT NULL,
    "version_number" INTEGER NOT NULL,
    "source_stream_reference" TEXT,
    "capture_frequency_seconds" DECIMAL(12,3),
    "field_of_view_geometry" JSONB,
    "field_of_view_type" TEXT,
    "clock_status" "CameraClockStatus" NOT NULL DEFAULT 'UNKNOWN',
    "measured_drift_ms" INTEGER,
    "correction_method" TEXT,
    "configuration_bundle_id" UUID,
    "lifecycle" TEXT NOT NULL DEFAULT 'DRAFT',
    "effective_from" TIMESTAMPTZ(3),
    "effective_until" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "camera_version_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "camera_zone_assignment" (
    "id" UUID NOT NULL,
    "camera_id" UUID NOT NULL,
    "camera_version_id" UUID NOT NULL,
    "zone_id" UUID NOT NULL,
    "effective_from" TIMESTAMPTZ(3) NOT NULL,
    "effective_until" TIMESTAMPTZ(3),
    "coverage_fraction" DECIMAL(6,5),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "camera_zone_assignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "camera_field_of_view" (
    "id" UUID NOT NULL,
    "camera_version_id" UUID NOT NULL,
    "geometry" JSONB NOT NULL,
    "geometry_type" TEXT NOT NULL,
    "coordinate_reference" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "camera_field_of_view_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "camera_health_record" (
    "id" UUID NOT NULL,
    "camera_id" UUID NOT NULL,
    "status" "CameraHealthStatus" NOT NULL,
    "clock_status" "CameraClockStatus" NOT NULL,
    "measured_drift_ms" INTEGER,
    "details" JSONB,
    "assessed_at" TIMESTAMPTZ(3) NOT NULL,
    "recorded_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "camera_health_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "camera_credential_reference" (
    "id" UUID NOT NULL,
    "camera_id" UUID NOT NULL,
    "credential_type" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "camera_credential_reference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_family" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "purpose" TEXT,
    "supported_input_type" TEXT,
    "supported_output_type" TEXT,
    "supported_vehicle_classes" JSONB,
    "owner" TEXT,
    "lifecycle" TEXT NOT NULL DEFAULT 'ACTIVE',
    "documentation" JSONB,
    "security_classification" TEXT NOT NULL DEFAULT 'RESTRICTED',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "model_family_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_version" (
    "id" UUID NOT NULL,
    "family_id" UUID NOT NULL,
    "version" TEXT NOT NULL,
    "lifecycle" "ModelLifecycle" NOT NULL DEFAULT 'DRAFT',
    "artifact_reference" TEXT,
    "integrity_hash" TEXT NOT NULL,
    "dataset_id" UUID,
    "dataset_version_id" UUID,
    "dataset_manifest_hash" TEXT,
    "label_origin_distribution" JSONB,
    "quality_class_distribution" JSONB,
    "split_policy" JSONB,
    "privacy_transformation" JSONB,
    "dataset_exclusions" JSONB,
    "dataset_limitations" JSONB,
    "source_code_revision" TEXT,
    "framework" TEXT,
    "framework_version" TEXT,
    "immutable_payload_hash" TEXT,
    "approved_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "model_version_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_output_contract" (
    "id" UUID NOT NULL,
    "model_version_id" UUID NOT NULL,
    "schema_version" TEXT NOT NULL,
    "schema" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "model_output_contract_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_approval" (
    "id" UUID NOT NULL,
    "model_version_id" UUID NOT NULL,
    "approved_by" UUID,
    "decision" TEXT NOT NULL,
    "notes" TEXT,
    "decided_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "model_approval_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_deployment" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "model_version_id" UUID NOT NULL,
    "producer_id" UUID NOT NULL,
    "camera_id" UUID,
    "name" TEXT NOT NULL,
    "adapter_type" TEXT NOT NULL,
    "endpoint" TEXT,
    "credential_reference" TEXT,
    "deployment_type" "ModelDeploymentType" NOT NULL DEFAULT 'SIMULATION',
    "runtime_image" TEXT,
    "runtime_image_hash" TEXT,
    "environment" TEXT,
    "configuration_bundle_id" UUID,
    "producer_registration_id" UUID,
    "effective_from" TIMESTAMPTZ(3),
    "effective_until" TIMESTAMPTZ(3),
    "rollback_target_deployment_id" UUID,
    "lifecycle" "ModelLifecycle" NOT NULL DEFAULT 'DRAFT',
    "timeout_ms" INTEGER NOT NULL DEFAULT 5000,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "zoneVersionId" UUID,

    CONSTRAINT "model_deployment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_deployment_scope" (
    "id" UUID NOT NULL,
    "deployment_id" UUID NOT NULL,
    "facility_id" UUID,
    "zone_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "model_deployment_scope_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_runtime_health" (
    "id" UUID NOT NULL,
    "deployment_id" UUID NOT NULL,
    "status" "DeploymentHealthStatus" NOT NULL,
    "consecutive_failures" INTEGER NOT NULL DEFAULT 0,
    "circuit_open_until" TIMESTAMPTZ(3),
    "details" JSONB,
    "assessed_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "model_runtime_health_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "human_task" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "task_type" "HumanTaskType" NOT NULL,
    "status" "HumanTaskStatus" NOT NULL DEFAULT 'CREATED',
    "priority" INTEGER NOT NULL DEFAULT 0,
    "facility_id" UUID,
    "zone_id" UUID,
    "artifact_id" UUID,
    "blindness" "HumanTaskBlindness" NOT NULL DEFAULT 'NOT_APPLICABLE',
    "due_at" TIMESTAMPTZ(3),
    "expires_at" TIMESTAMPTZ(3),
    "created_by" UUID NOT NULL,
    "correlation_id" TEXT,
    "causation_id" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "human_task_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "human_task_assignment" (
    "id" UUID NOT NULL,
    "task_id" UUID NOT NULL,
    "assignee_user_id" UUID NOT NULL,
    "assigned_by" UUID NOT NULL,
    "assignment_type" TEXT NOT NULL DEFAULT 'MANUAL',
    "status" "HumanTaskAssignmentStatus" NOT NULL DEFAULT 'ACTIVE',
    "assigned_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ended_at" TIMESTAMPTZ(3),

    CONSTRAINT "human_task_assignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "human_task_instruction" (
    "id" UUID NOT NULL,
    "task_id" UUID NOT NULL,
    "sequence" INTEGER NOT NULL,
    "instruction" TEXT NOT NULL,
    "required" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "human_task_instruction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "human_task_target" (
    "id" UUID NOT NULL,
    "task_id" UUID NOT NULL,
    "target_type" TEXT NOT NULL,
    "target_id" UUID NOT NULL,
    "metadata" JSONB,

    CONSTRAINT "human_task_target_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "human_task_exposure_policy" (
    "id" UUID NOT NULL,
    "task_id" UUID NOT NULL,
    "blindness" "HumanTaskBlindness" NOT NULL,
    "allowed_fields" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "prohibited_fields" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "human_task_exposure_policy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "human_task_response" (
    "id" UUID NOT NULL,
    "task_id" UUID NOT NULL,
    "responder_user_id" UUID NOT NULL,
    "response_type" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "represented_time" TIMESTAMPTZ(3),
    "annotation_time" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "observation_id" UUID,
    "limitation_codes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "submitted_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "human_task_response_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "human_task_attachment" (
    "id" UUID NOT NULL,
    "task_id" UUID NOT NULL,
    "artifact_id" UUID NOT NULL,
    "purpose" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "human_task_attachment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "human_task_status_transition" (
    "id" UUID NOT NULL,
    "task_id" UUID NOT NULL,
    "from_status" "HumanTaskStatus",
    "to_status" "HumanTaskStatus" NOT NULL,
    "actor_user_id" UUID NOT NULL,
    "reason" TEXT,
    "correlation_id" TEXT,
    "causation_id" TEXT,
    "transitioned_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "human_task_status_transition_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "human_task_technical_failure" (
    "id" UUID NOT NULL,
    "task_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "retryable" BOOLEAN NOT NULL DEFAULT false,
    "details" JSONB,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "human_task_technical_failure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "validation_reference_assignment" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "reference_evidence_id" UUID NOT NULL,
    "target_type" TEXT NOT NULL,
    "target_id" UUID NOT NULL,
    "role" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "scope" JSONB NOT NULL,
    "assigned_by" UUID NOT NULL,
    "assigned_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "eligibility_basis" JSONB NOT NULL,
    "limitations" TEXT[],

    CONSTRAINT "validation_reference_assignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "validation_comparison" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "assignment_id" UUID NOT NULL,
    "target_type" TEXT NOT NULL,
    "target_id" UUID NOT NULL,
    "target_estimate_id" UUID,
    "target_safe_abstention_id" UUID,
    "target_evidence_id" UUID,
    "target_projection_id" UUID,
    "method_version" TEXT NOT NULL,
    "configuration_snapshot" JSONB NOT NULL,
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ(3),

    CONSTRAINT "validation_comparison_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "validation_comparability_assessment" (
    "id" UUID NOT NULL,
    "comparison_id" UUID NOT NULL,
    "outcome" TEXT NOT NULL,
    "dimensions" JSONB NOT NULL,
    "time_difference_seconds" DECIMAL(14,3),
    "coverage_assessment" JSONB,
    "limitations" TEXT[],
    "assessed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "validation_comparability_assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "validation_independence_assessment" (
    "id" UUID NOT NULL,
    "comparison_id" UUID NOT NULL,
    "classification" TEXT NOT NULL,
    "confidence" DECIMAL(6,5) NOT NULL,
    "dimensions" JSONB NOT NULL,
    "same_artifact" BOOLEAN NOT NULL DEFAULT false,
    "same_camera" BOOLEAN NOT NULL DEFAULT false,
    "estimate_exposure" BOOLEAN NOT NULL DEFAULT false,
    "task_blindness" TEXT,
    "limitations" TEXT[],
    "assessed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "validation_independence_assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "validation_blindness_assessment" (
    "id" UUID NOT NULL,
    "comparison_id" UUID NOT NULL,
    "blindness" TEXT NOT NULL,
    "exposure_details" JSONB NOT NULL,
    "limitation_codes" TEXT[],
    "assessed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "validation_blindness_assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "validation_record" (
    "id" UUID NOT NULL,
    "comparison_id" UUID NOT NULL,
    "outcome" TEXT NOT NULL,
    "absolute_difference" DECIMAL(14,6),
    "relative_difference" DECIMAL(14,8),
    "configured_tolerance" DECIMAL(14,6),
    "candidate_state_difference" INTEGER,
    "direction" TEXT,
    "reasons" TEXT[],
    "limitations" TEXT[],
    "completed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "integrity_hash" TEXT NOT NULL,

    CONSTRAINT "validation_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "validation_dimension_result" (
    "id" UUID NOT NULL,
    "record_id" UUID NOT NULL,
    "dimension" TEXT NOT NULL,
    "target_value" JSONB,
    "reference_value" JSONB,
    "outcome" TEXT NOT NULL,
    "reason" TEXT,

    CONSTRAINT "validation_dimension_result_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "validation_technical_failure" (
    "id" UUID NOT NULL,
    "comparison_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "details" JSONB,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "validation_technical_failure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candidate_operational_experience" (
    "id" UUID NOT NULL,
    "validation_record_id" UUID,
    "source_type" TEXT NOT NULL DEFAULT 'VALIDATION_RECORD',
    "source_id" UUID,
    "lineage" JSONB,
    "tenant_id" UUID NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'CANDIDATE',
    "payload" JSONB NOT NULL,
    "proposed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "candidate_operational_experience_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quarantine_case" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "zone_id" UUID NOT NULL,
    "status" "QuarantineCaseStatus" NOT NULL DEFAULT 'OPEN',
    "priority" INTEGER NOT NULL DEFAULT 0,
    "deduplication_key" TEXT NOT NULL,
    "reference_time" TIMESTAMPTZ(3) NOT NULL,
    "source_anomaly_key" TEXT,
    "opened_by" UUID,
    "opened_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    "closed_at" TIMESTAMPTZ(3),
    "correlation_id" TEXT,
    "causation_id" TEXT,

    CONSTRAINT "quarantine_case_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quarantine_trigger" (
    "id" UUID NOT NULL,
    "case_id" UUID NOT NULL,
    "trigger_type" "QuarantineTriggerType" NOT NULL,
    "source_type" TEXT NOT NULL,
    "source_id" UUID,
    "source_event_id" UUID,
    "severity" TEXT,
    "details" JSONB NOT NULL,
    "triggered_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quarantine_trigger_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quarantine_case_snapshot" (
    "id" UUID NOT NULL,
    "case_id" UUID NOT NULL,
    "snapshot" JSONB NOT NULL,
    "integrity_hash" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quarantine_case_snapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quarantine_assignment" (
    "id" UUID NOT NULL,
    "case_id" UUID NOT NULL,
    "assigned_user_id" UUID NOT NULL,
    "assigned_by" UUID NOT NULL,
    "role" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "assigned_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ended_at" TIMESTAMPTZ(3),

    CONSTRAINT "quarantine_assignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quarantine_comment" (
    "id" UUID NOT NULL,
    "case_id" UUID NOT NULL,
    "author_user_id" UUID NOT NULL,
    "body" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quarantine_comment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quarantine_attachment" (
    "id" UUID NOT NULL,
    "case_id" UUID NOT NULL,
    "artifact_id" UUID NOT NULL,
    "purpose" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quarantine_attachment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quarantine_resolution" (
    "id" UUID NOT NULL,
    "case_id" UUID NOT NULL,
    "resolution_type" "QuarantineResolutionType" NOT NULL,
    "authoritative_reference_type" TEXT NOT NULL,
    "authoritative_reference_id" UUID,
    "notes" TEXT,
    "resolved_by" UUID NOT NULL,
    "resolved_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quarantine_resolution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quarantine_status_transition" (
    "id" UUID NOT NULL,
    "case_id" UUID NOT NULL,
    "from_status" "QuarantineCaseStatus",
    "to_status" "QuarantineCaseStatus" NOT NULL,
    "actor_user_id" UUID,
    "reason" TEXT,
    "correlation_id" TEXT,
    "causation_id" TEXT,
    "transitioned_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quarantine_status_transition_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quarantine_technical_failure" (
    "id" UUID NOT NULL,
    "case_id" UUID,
    "source_event_id" UUID,
    "code" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "retryable" BOOLEAN NOT NULL DEFAULT true,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quarantine_technical_failure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "persistent_conflict_tracker" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "zone_id" UUID NOT NULL,
    "source_pair_key" TEXT NOT NULL,
    "rolling_window_start" TIMESTAMPTZ(3) NOT NULL,
    "rolling_window_end" TIMESTAMPTZ(3) NOT NULL,
    "severe_count" INTEGER NOT NULL DEFAULT 0,
    "threshold_count" INTEGER NOT NULL DEFAULT 3,
    "escalated_at" TIMESTAMPTZ(3),
    "last_conflict_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "persistent_conflict_tracker_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "maintenance_case" (
    "id" UUID NOT NULL,
    "quarantine_case_id" UUID,
    "tenant_id" UUID NOT NULL,
    "facility_id" UUID,
    "zone_id" UUID,
    "camera_id" UUID,
    "status" "MaintenanceCaseStatus" NOT NULL DEFAULT 'OPEN',
    "reason" TEXT NOT NULL,
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ(3),

    CONSTRAINT "maintenance_case_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "maintenance_action" (
    "id" UUID NOT NULL,
    "maintenance_case_id" UUID NOT NULL,
    "action_type" TEXT NOT NULL,
    "details" JSONB NOT NULL,
    "performed_by" UUID,
    "performed_at" TIMESTAMPTZ(3),

    CONSTRAINT "maintenance_action_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "maintenance_finding" (
    "id" UUID NOT NULL,
    "maintenance_case_id" UUID NOT NULL,
    "finding_type" TEXT NOT NULL,
    "details" JSONB NOT NULL,
    "recorded_by" UUID NOT NULL,
    "recorded_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "maintenance_finding_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reward_policy" (
    "id" UUID NOT NULL,
    "tenant_id" UUID,
    "code" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "scope" JSONB NOT NULL,
    "formula" JSONB NOT NULL,
    "cooldown_policy" JSONB NOT NULL,
    "anti_gaming_policy" JSONB NOT NULL,
    "effective_from" TIMESTAMPTZ(3) NOT NULL,
    "effective_until" TIMESTAMPTZ(3),
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "integrity_hash" TEXT NOT NULL,

    CONSTRAINT "reward_policy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reward_opportunity" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "policy_id" UUID NOT NULL,
    "zone_id" UUID NOT NULL,
    "processing_window_id" UUID,
    "purpose" TEXT NOT NULL,
    "trigger_type" TEXT NOT NULL,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "allowed_contributor_class" TEXT NOT NULL,
    "maximum_rewards" INTEGER NOT NULL,
    "rewards_issued" INTEGER NOT NULL DEFAULT 0,
    "blind_contribution_required" BOOLEAN NOT NULL DEFAULT false,
    "starts_at" TIMESTAMPTZ(3) NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "status" "RewardOpportunityStatus" NOT NULL DEFAULT 'OPEN',
    "source_type" TEXT NOT NULL,
    "source_id" UUID,
    "deduplication_key" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reward_opportunity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reward_eligibility_assessment" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "contributor_user_id" UUID NOT NULL,
    "producer_id" UUID,
    "observation_id" UUID NOT NULL,
    "qualification_record_id" UUID,
    "human_task_id" UUID,
    "policy_id" UUID NOT NULL,
    "opportunity_id" UUID,
    "lifecycle" "RewardLifecycle" NOT NULL DEFAULT 'PENDING',
    "eligibility_inputs" JSONB NOT NULL,
    "formula_components" JSONB NOT NULL,
    "points" DECIMAL(12,3),
    "reasons" JSONB NOT NULL,
    "limitations" JSONB NOT NULL,
    "duplicate_equivalent" BOOLEAN NOT NULL DEFAULT false,
    "cooldown_blocked" BOOLEAN NOT NULL DEFAULT false,
    "anti_gaming_flags" JSONB NOT NULL,
    "assessed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "integrity_hash" TEXT NOT NULL,

    CONSTRAINT "reward_eligibility_assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reward_record" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "contributor_user_id" UUID NOT NULL,
    "assessment_id" UUID NOT NULL,
    "policy_id" UUID NOT NULL,
    "opportunity_id" UUID,
    "source_observation_id" UUID NOT NULL,
    "lifecycle" "RewardLifecycle" NOT NULL DEFAULT 'PROVISIONALLY_APPROVED',
    "reward_type" "RewardUnitType" NOT NULL DEFAULT 'POINTS',
    "amount" DECIMAL(12,3) NOT NULL,
    "unit" TEXT NOT NULL DEFAULT 'POINT',
    "reason" TEXT NOT NULL,
    "approved_by" UUID,
    "approved_at" TIMESTAMPTZ(3),
    "issued_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "integrity_hash" TEXT NOT NULL,

    CONSTRAINT "reward_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reward_ledger_entry" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "contributor_user_id" UUID NOT NULL,
    "reward_id" UUID,
    "policy_id" UUID NOT NULL,
    "entry_type" "RewardLedgerEntryType" NOT NULL,
    "amount" DECIMAL(12,3) NOT NULL,
    "unit" TEXT NOT NULL DEFAULT 'POINT',
    "reason" TEXT NOT NULL,
    "source_reference_type" TEXT NOT NULL,
    "source_reference_id" UUID NOT NULL,
    "balance_projection_reference" TEXT,
    "recorded_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "integrity_hash" TEXT NOT NULL,

    CONSTRAINT "reward_ledger_entry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reward_adjustment" (
    "id" UUID NOT NULL,
    "reward_id" UUID NOT NULL,
    "delta" DECIMAL(12,3) NOT NULL,
    "reason" TEXT NOT NULL,
    "adjusted_by" UUID NOT NULL,
    "adjusted_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reward_adjustment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reward_reversal" (
    "id" UUID NOT NULL,
    "reward_id" UUID NOT NULL,
    "reason" TEXT NOT NULL,
    "reversed_by" UUID NOT NULL,
    "reversed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reward_reversal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reward_cooldown" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "contributor_user_id" UUID NOT NULL,
    "zone_id" UUID NOT NULL,
    "processing_window_id" UUID NOT NULL,
    "contribution_class" TEXT NOT NULL,
    "starts_at" TIMESTAMPTZ(3) NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "source_reward_id" UUID,

    CONSTRAINT "reward_cooldown_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contributor_badge" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "criteria" JSONB NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contributor_badge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contributor_badge_award" (
    "id" UUID NOT NULL,
    "badge_id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "contributor_user_id" UUID NOT NULL,
    "source_type" TEXT NOT NULL,
    "source_id" UUID NOT NULL,
    "awarded_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contributor_badge_award_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "community_impact_record" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "contributor_user_id" UUID NOT NULL,
    "accepted_observations" INTEGER NOT NULL DEFAULT 0,
    "uncertainty_opportunities_answered" INTEGER NOT NULL DEFAULT 0,
    "field_tasks_completed" INTEGER NOT NULL DEFAULT 0,
    "corrections_submitted" INTEGER NOT NULL DEFAULT 0,
    "community_contribution_count" INTEGER NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "community_impact_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reward_technical_failure" (
    "id" UUID NOT NULL,
    "tenant_id" UUID,
    "source_event_id" UUID,
    "observation_id" UUID,
    "code" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "retryable" BOOLEAN NOT NULL DEFAULT true,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reward_technical_failure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_method_version" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "implementation_ref" TEXT NOT NULL,
    "parameters" JSONB NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "learning_method_version_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_question" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "question_type" "LearningQuestionType" NOT NULL,
    "subject" TEXT NOT NULL,
    "target_producer_id" UUID,
    "target_producer_class" TEXT,
    "observation_mode" "ObservationMode",
    "facility_id" UUID,
    "zone_id" UUID,
    "context" JSONB NOT NULL,
    "time_range_start" TIMESTAMPTZ(3),
    "time_range_end" TIMESTAMPTZ(3),
    "required_validation_type" TEXT,
    "required_independence" TEXT,
    "required_blindness" TEXT,
    "minimum_effective_sample" INTEGER NOT NULL DEFAULT 1,
    "purpose" TEXT NOT NULL,
    "knowledge_category_target" TEXT NOT NULL,
    "configuration_bundle_id" UUID,
    "learning_method_version_id" UUID NOT NULL,
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lifecycle" TEXT NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT "learning_question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_episode" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "question_id" UUID NOT NULL,
    "status" "LearningEpisodeStatus" NOT NULL DEFAULT 'DRAFT',
    "configuration_bundle_id" UUID,
    "method_version_id" UUID NOT NULL,
    "correlation_id" TEXT,
    "causation_id" TEXT,
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "started_at" TIMESTAMPTZ(3),
    "completed_at" TIMESTAMPTZ(3),
    "lock_key" TEXT NOT NULL,

    CONSTRAINT "learning_episode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_eligibility_assessment" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "candidate_experience_id" UUID NOT NULL,
    "question_id" UUID NOT NULL,
    "outcome" "LearningEligibilityOutcome" NOT NULL,
    "reasons" JSONB NOT NULL,
    "limitations" JSONB NOT NULL,
    "circularity_graph" JSONB NOT NULL,
    "assessed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "integrity_hash" TEXT NOT NULL,

    CONSTRAINT "learning_eligibility_assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_eligibility_criterion" (
    "id" UUID NOT NULL,
    "assessment_id" UUID NOT NULL,
    "criterion_code" TEXT NOT NULL,
    "passed" BOOLEAN NOT NULL,
    "actual" JSONB NOT NULL,
    "expected" JSONB NOT NULL,
    "reason" TEXT NOT NULL,
    "limitation" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "learning_eligibility_criterion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "eligible_operational_experience" (
    "id" UUID NOT NULL,
    "assessment_id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "candidate_experience_id" UUID NOT NULL,
    "authoritative_references" JSONB NOT NULL,
    "scope" JSONB NOT NULL,
    "limitations" JSONB NOT NULL,
    "eligible_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "integrity_hash" TEXT NOT NULL,

    CONSTRAINT "eligible_operational_experience_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_experience_membership" (
    "id" UUID NOT NULL,
    "episode_id" UUID NOT NULL,
    "candidate_experience_id" UUID NOT NULL,
    "eligible_experience_id" UUID,
    "membership_status" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "limitations" JSONB NOT NULL,
    "frozen_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "learning_experience_membership_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_analysis" (
    "id" UUID NOT NULL,
    "episode_id" UUID NOT NULL,
    "analysis_type" TEXT NOT NULL,
    "method_version" TEXT NOT NULL,
    "input_snapshot" JSONB NOT NULL,
    "statistics" JSONB NOT NULL,
    "findings" JSONB NOT NULL,
    "uncertainty" DECIMAL(8,6),
    "limitations" JSONB NOT NULL,
    "completed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "integrity_hash" TEXT NOT NULL,

    CONSTRAINT "learning_analysis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_outcome" (
    "id" UUID NOT NULL,
    "episode_id" UUID NOT NULL,
    "outcome_type" "LearningOutcomeType" NOT NULL,
    "target_knowledge_category" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "proposed_statement" TEXT NOT NULL,
    "structured_value" JSONB NOT NULL,
    "uncertainty" DECIMAL(8,6),
    "strength" DECIMAL(8,6),
    "scope" JSONB NOT NULL,
    "applicability" JSONB NOT NULL,
    "proposed_effective_time" TIMESTAMPTZ(3),
    "existing_knowledge_reference" TEXT,
    "rationale" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "integrity_hash" TEXT NOT NULL,

    CONSTRAINT "learning_outcome_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_no_update_record" (
    "id" UUID NOT NULL,
    "episode_id" UUID NOT NULL,
    "reasons" JSONB NOT NULL,
    "rationale" TEXT NOT NULL,
    "completed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "integrity_hash" TEXT NOT NULL,

    CONSTRAINT "learning_no_update_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_technical_failure" (
    "id" UUID NOT NULL,
    "episode_id" UUID,
    "code" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "details" JSONB NOT NULL,
    "retryable" BOOLEAN NOT NULL DEFAULT true,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "learning_technical_failure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_approval_request" (
    "id" UUID NOT NULL,
    "episode_id" UUID NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "requested_by" UUID NOT NULL,
    "requested_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "decided_by" UUID,
    "decided_at" TIMESTAMPTZ(3),
    "reason" TEXT,

    CONSTRAINT "learning_approval_request_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_execution_step" (
    "id" UUID NOT NULL,
    "episode_id" UUID NOT NULL,
    "sequence" INTEGER NOT NULL,
    "step_code" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "input_reference" JSONB,
    "output_reference" JSONB,
    "started_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ(3),

    CONSTRAINT "learning_execution_step_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "knowledge_item" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "category" "KnowledgeCategory" NOT NULL,
    "subject_type" TEXT NOT NULL,
    "subject_identity" TEXT NOT NULL,
    "owner_id" UUID NOT NULL,
    "lifecycle_summary" TEXT NOT NULL DEFAULT 'CANDIDATE',
    "creation_source" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "knowledge_item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "knowledge_version" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "version_number" INTEGER NOT NULL,
    "statement" TEXT NOT NULL,
    "structured_value" JSONB NOT NULL,
    "unit" TEXT,
    "uncertainty" DECIMAL(8,6),
    "strength" DECIMAL(8,6),
    "scope" JSONB NOT NULL,
    "applicability" JSONB NOT NULL,
    "source_learning_episode_id" UUID,
    "source_import_id" UUID,
    "method_version" TEXT NOT NULL,
    "configuration_bundle_id" UUID,
    "proposed_effective_time" TIMESTAMPTZ(3),
    "actual_effective_time" TIMESTAMPTZ(3),
    "effective_until" TIMESTAMPTZ(3),
    "lifecycle" "KnowledgeVersionLifecycle" NOT NULL DEFAULT 'CANDIDATE',
    "integrity_hash" TEXT NOT NULL,
    "submitted_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "knowledge_version_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "knowledge_statement" (
    "id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "text" TEXT NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'en',

    CONSTRAINT "knowledge_statement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "knowledge_scope" (
    "id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "scope_type" TEXT NOT NULL,
    "scope_identity" TEXT,
    "precedence" INTEGER NOT NULL,

    CONSTRAINT "knowledge_scope_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "knowledge_applicability" (
    "id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "process" TEXT,
    "purpose" TEXT,
    "observation_mode" TEXT,
    "context" JSONB NOT NULL,

    CONSTRAINT "knowledge_applicability_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "knowledge_uncertainty" (
    "id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "value" DECIMAL(8,6) NOT NULL,
    "basis" JSONB NOT NULL,
    "method" TEXT NOT NULL,

    CONSTRAINT "knowledge_uncertainty_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "knowledge_strength" (
    "id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "value" DECIMAL(8,6) NOT NULL,
    "basis" JSONB NOT NULL,
    "method" TEXT NOT NULL,

    CONSTRAINT "knowledge_strength_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "knowledge_approval" (
    "id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "status" "KnowledgeApprovalStatus" NOT NULL DEFAULT 'PENDING',
    "submitted_by" UUID,
    "submitted_at" TIMESTAMPTZ(3),
    "decided_by" UUID,
    "decided_at" TIMESTAMPTZ(3),
    "reason" TEXT,

    CONSTRAINT "knowledge_approval_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "knowledge_activation" (
    "id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "scheduled_for" TIMESTAMPTZ(3),
    "activated_at" TIMESTAMPTZ(3),
    "activated_by" UUID,

    CONSTRAINT "knowledge_activation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "knowledge_supersession" (
    "id" UUID NOT NULL,
    "prior_version_id" UUID NOT NULL,
    "successor_version_id" UUID NOT NULL,
    "reason" TEXT NOT NULL,
    "recorded_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "knowledge_supersession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "knowledge_retirement" (
    "id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "reason" TEXT NOT NULL,
    "retired_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "retired_by" UUID NOT NULL,

    CONSTRAINT "knowledge_retirement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "knowledge_restoration" (
    "id" UUID NOT NULL,
    "source_version_id" UUID NOT NULL,
    "restored_version_id" UUID NOT NULL,
    "reason" TEXT NOT NULL,
    "restored_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "knowledge_restoration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "knowledge_import" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "source_system" TEXT NOT NULL,
    "authority" TEXT NOT NULL,
    "source_version" TEXT NOT NULL,
    "mapping" JSONB NOT NULL,
    "integrity_hash" TEXT NOT NULL,
    "rationale" TEXT NOT NULL,
    "scope" JSONB NOT NULL,
    "limitations" JSONB NOT NULL,
    "approvalStatus" "KnowledgeApprovalStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "knowledge_import_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "knowledge_usage" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "knowledge_version_id" UUID NOT NULL,
    "process_execution_type" TEXT NOT NULL,
    "process_execution_id" UUID NOT NULL,
    "purpose" TEXT NOT NULL,
    "use_type" "KnowledgeUsageType" NOT NULL,
    "input_effect" JSONB NOT NULL,
    "limitations" JSONB NOT NULL,
    "resolved_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "configuration_bundle_id" UUID,
    "result_reference" JSONB NOT NULL,

    CONSTRAINT "knowledge_usage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "knowledge_resolution" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "category" "KnowledgeCategory" NOT NULL,
    "input" JSONB NOT NULL,
    "applicable_version_ids" JSONB NOT NULL,
    "rejected_versions" JSONB NOT NULL,
    "precedence" JSONB NOT NULL,
    "effective_at" TIMESTAMPTZ(3) NOT NULL,
    "method" TEXT NOT NULL,
    "resolution_hash" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "knowledge_resolution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trust_projection" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "producer_id" UUID NOT NULL,
    "context" JSONB NOT NULL,
    "reference_time" TIMESTAMPTZ(3) NOT NULL,
    "value" DECIMAL(8,6) NOT NULL,
    "uncertainty" DECIMAL(8,6),
    "basis" TEXT NOT NULL,
    "resolution_method" TEXT NOT NULL,
    "configuration_bundle_id" UUID,
    "expires_at" TIMESTAMPTZ(3),
    "limitations" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trust_projection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trust_projection_component" (
    "id" UUID NOT NULL,
    "projection_id" UUID NOT NULL,
    "knowledge_version_id" UUID,
    "source_type" TEXT NOT NULL,
    "value" DECIMAL(8,6) NOT NULL,
    "weight" DECIMAL(8,6) NOT NULL,
    "rationale" TEXT NOT NULL,

    CONSTRAINT "trust_projection_component_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trust_projection_history" (
    "id" UUID NOT NULL,
    "projection_id" UUID NOT NULL,
    "prior_projection_id" UUID,
    "reason" TEXT NOT NULL,
    "recorded_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trust_projection_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "knowledge_technical_failure" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "operation" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "details" JSONB NOT NULL,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "knowledge_technical_failure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "snapshot" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "type" "SnapshotType" NOT NULL,
    "facility_id" UUID,
    "zone_id" UUID,
    "zone_version_id" UUID,
    "reference_time" TIMESTAMPTZ(3) NOT NULL,
    "source_identity_hash" TEXT NOT NULL,
    "configuration_bundle_id" UUID,
    "candidateState" "CandidateState",
    "safe_abstention_id" UUID,
    "estimate_id" UUID,
    "label_origin" "SnapshotLabelOrigin" NOT NULL,
    "quality_class" "DatasetQualityClass" NOT NULL,
    "source_summary" JSONB NOT NULL,
    "diagnostics" JSONB NOT NULL,
    "privacy_state" JSONB NOT NULL,
    "integrity_hash" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "snapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "snapshot_source" (
    "id" UUID NOT NULL,
    "snapshot_id" UUID NOT NULL,
    "source_type" TEXT NOT NULL,
    "source_id" UUID NOT NULL,
    "source_hash" TEXT,
    "lineage" JSONB NOT NULL,

    CONSTRAINT "snapshot_source_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "snapshot_artifact_reference" (
    "id" UUID NOT NULL,
    "snapshot_id" UUID NOT NULL,
    "artifact_id" UUID NOT NULL,
    "artifact_version_id" UUID,
    "content_hash" TEXT,
    "role" TEXT NOT NULL,
    "privacy_state" JSONB NOT NULL,

    CONSTRAINT "snapshot_artifact_reference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "snapshot_label" (
    "id" UUID NOT NULL,
    "snapshot_id" UUID NOT NULL,
    "origin" "SnapshotLabelOrigin" NOT NULL,
    "candidateState" "CandidateState",
    "value" JSONB NOT NULL,
    "uncertainty" DECIMAL(8,6),
    "provenance" JSONB NOT NULL,
    "governed_import_id" UUID,

    CONSTRAINT "snapshot_label_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "snapshot_eligibility_assessment" (
    "id" UUID NOT NULL,
    "snapshot_id" UUID NOT NULL,
    "outcome" "SnapshotEligibilityOutcome" NOT NULL,
    "criteria" JSONB NOT NULL,
    "limitations" JSONB NOT NULL,
    "assessed_by" UUID,
    "assessed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "configuration_version_ids" JSONB NOT NULL,
    "integrity_hash" TEXT NOT NULL,

    CONSTRAINT "snapshot_eligibility_assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "snapshot_quality_assessment" (
    "id" UUID NOT NULL,
    "snapshot_id" UUID NOT NULL,
    "quality_class" "DatasetQualityClass" NOT NULL,
    "criteria" JSONB NOT NULL,
    "rationale" JSONB NOT NULL,
    "configuration_version_ids" JSONB NOT NULL,
    "assessed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "snapshot_quality_assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "purpose" TEXT NOT NULL,
    "owner_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dataset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_version" (
    "id" UUID NOT NULL,
    "dataset_id" UUID NOT NULL,
    "version_number" INTEGER NOT NULL,
    "lifecycle" "DatasetVersionLifecycle" NOT NULL DEFAULT 'DRAFT',
    "schema_version" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "criteria" JSONB NOT NULL,
    "privacy_policy" JSONB NOT NULL,
    "content_hash" TEXT,
    "frozen_at" TIMESTAMPTZ(3),
    "released_at" TIMESTAMPTZ(3),
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dataset_version_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_sample" (
    "id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "stable_sample_key" TEXT NOT NULL,
    "quality_class" "DatasetQualityClass" NOT NULL,
    "privacy_state" JSONB NOT NULL,
    "lineage_hash" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dataset_sample_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_sample_membership" (
    "id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "sample_id" UUID NOT NULL,
    "snapshot_id" UUID NOT NULL,
    "added_by" UUID NOT NULL,
    "added_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reason" TEXT NOT NULL,

    CONSTRAINT "dataset_sample_membership_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_label" (
    "id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "sample_id" UUID NOT NULL,
    "origin" "SnapshotLabelOrigin" NOT NULL,
    "candidateState" "CandidateState",
    "value" JSONB NOT NULL,
    "provenance" JSONB NOT NULL,

    CONSTRAINT "dataset_label_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_annotation" (
    "id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "sample_id" UUID NOT NULL,
    "annotation_type" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "artifact_id" UUID,
    "created_by" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dataset_annotation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_split" (
    "id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "sample_id" UUID NOT NULL,
    "split" "DatasetSplitType" NOT NULL,
    "strategy" TEXT NOT NULL,
    "grouping_key" TEXT NOT NULL,
    "rationale" JSONB NOT NULL,

    CONSTRAINT "dataset_split_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_duplicate_group" (
    "id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "group_key" TEXT NOT NULL,
    "method" TEXT NOT NULL,
    "confidence" DECIMAL(8,6) NOT NULL,
    "basis" JSONB NOT NULL,

    CONSTRAINT "dataset_duplicate_group_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_transformation_pipeline" (
    "id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "pipeline_version" TEXT NOT NULL,
    "steps" JSONB NOT NULL,
    "fail_closed" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "dataset_transformation_pipeline_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_transformation_execution" (
    "id" UUID NOT NULL,
    "pipeline_id" UUID NOT NULL,
    "input_artifact_id" UUID NOT NULL,
    "output_artifact_id" UUID,
    "parameters" JSONB NOT NULL,
    "started_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ(3),
    "input_hash" TEXT NOT NULL,
    "output_hash" TEXT,
    "privacy_result" JSONB NOT NULL,
    "status" TEXT NOT NULL,
    "failure_reason" TEXT,

    CONSTRAINT "dataset_transformation_execution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_export" (
    "id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "format" "DatasetExportFormat" NOT NULL,
    "status" "DatasetExportStatus" NOT NULL DEFAULT 'PENDING',
    "manifest" JSONB NOT NULL,
    "artifact_id" UUID,
    "content_hash" TEXT,
    "privacy_status" JSONB NOT NULL,
    "restrictions" JSONB NOT NULL,
    "requested_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ(3),

    CONSTRAINT "dataset_export_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_approval" (
    "id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "status" TEXT NOT NULL,
    "submitted_by" UUID,
    "decided_by" UUID,
    "reason" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dataset_approval_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_withdrawal" (
    "id" UUID NOT NULL,
    "version_id" UUID NOT NULL,
    "status" "DatasetWithdrawalStatus" NOT NULL DEFAULT 'REQUESTED',
    "reason" TEXT NOT NULL,
    "requested_by" UUID NOT NULL,
    "requested_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dataset_withdrawal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_technical_failure" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "operation" TEXT NOT NULL,
    "source_reference" JSONB NOT NULL,
    "code" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "details" JSONB NOT NULL,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dataset_technical_failure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_development_run" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "family_id" UUID NOT NULL,
    "dataset_id" UUID NOT NULL,
    "dataset_version_id" UUID NOT NULL,
    "external_system_reference" TEXT,
    "training_split" JSONB NOT NULL,
    "validation_split" JSONB NOT NULL,
    "test_split" JSONB NOT NULL,
    "source_code_revision" TEXT NOT NULL,
    "training_configuration" JSONB NOT NULL,
    "random_seed" INTEGER NOT NULL,
    "framework" TEXT NOT NULL,
    "framework_version" TEXT NOT NULL,
    "status" "ModelDevelopmentRunStatus" NOT NULL DEFAULT 'CREATED',
    "output_model_version_id" UUID,
    "reproducibility_metadata" JSONB NOT NULL,
    "started_at" TIMESTAMPTZ(3),
    "completed_at" TIMESTAMPTZ(3),
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "model_development_run_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_development_environment" (
    "id" UUID NOT NULL,
    "development_run_id" UUID NOT NULL,
    "container_image" TEXT,
    "image_hash" TEXT,
    "hardware" JSONB,
    "dependencies" JSONB NOT NULL,
    "environment_hash" TEXT NOT NULL,

    CONSTRAINT "model_development_environment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_training_input" (
    "id" UUID NOT NULL,
    "development_run_id" UUID NOT NULL,
    "dataset_version_id" UUID NOT NULL,
    "dataset_manifest_hash" TEXT NOT NULL,
    "split" TEXT NOT NULL,
    "filters" JSONB,
    "exclusions" JSONB,
    "lineage_hash" TEXT NOT NULL,

    CONSTRAINT "model_training_input_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_evaluation_run" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "model_version_id" UUID NOT NULL,
    "dataset_version_id" UUID NOT NULL,
    "sample_subset" JSONB NOT NULL,
    "label_origins" JSONB NOT NULL,
    "independence_limitations" JSONB,
    "method" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "started_at" TIMESTAMPTZ(3) NOT NULL,
    "completed_at" TIMESTAMPTZ(3),
    "created_by" UUID NOT NULL,

    CONSTRAINT "model_evaluation_run_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_evaluation_metric" (
    "id" UUID NOT NULL,
    "evaluation_run_id" UUID NOT NULL,
    "metric_name" TEXT NOT NULL,
    "metric_value" DECIMAL(20,8) NOT NULL,
    "unit" TEXT,
    "sample_subset" JSONB,
    "label_origin" TEXT,
    "confidence_interval" JSONB,
    "limitations" JSONB,

    CONSTRAINT "model_evaluation_metric_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_artifact" (
    "id" UUID NOT NULL,
    "model_version_id" UUID NOT NULL,
    "artifact_type" "ModelArtifactType" NOT NULL,
    "storage_reference" TEXT NOT NULL,
    "content_hash" TEXT NOT NULL,
    "size_bytes" BIGINT NOT NULL,
    "media_type" TEXT NOT NULL,
    "signature_reference" TEXT,
    "privacy_classification" TEXT NOT NULL DEFAULT 'RESTRICTED',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "model_artifact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_deployment_version" (
    "id" UUID NOT NULL,
    "deployment_id" UUID NOT NULL,
    "version_number" INTEGER NOT NULL,
    "model_version_id" UUID NOT NULL,
    "runtime_image" TEXT NOT NULL,
    "runtime_image_hash" TEXT NOT NULL,
    "output_contract_id" UUID NOT NULL,
    "configuration_bundle_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "model_deployment_version_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_deployment_traffic_policy" (
    "id" UUID NOT NULL,
    "deployment_id" UUID NOT NULL,
    "traffic_percent" DECIMAL(5,2) NOT NULL,
    "selection_method" TEXT NOT NULL,
    "constraints" JSONB,
    "effective_from" TIMESTAMPTZ(3) NOT NULL,
    "effective_until" TIMESTAMPTZ(3),

    CONSTRAINT "model_deployment_traffic_policy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_deployment_health" (
    "id" UUID NOT NULL,
    "deployment_id" UUID NOT NULL,
    "status" "DeploymentHealthStatus" NOT NULL,
    "latency_ms" DECIMAL(12,3),
    "failure_rate" DECIMAL(8,6),
    "schema_compatible" BOOLEAN NOT NULL DEFAULT true,
    "details" JSONB,
    "assessed_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "model_deployment_health_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_deployment_rollback" (
    "id" UUID NOT NULL,
    "deployment_id" UUID NOT NULL,
    "replaced_model_version_id" UUID NOT NULL,
    "restored_deployment_id" UUID NOT NULL,
    "reason" TEXT NOT NULL,
    "validation_required" BOOLEAN NOT NULL DEFAULT true,
    "configuration_update_reference" TEXT,
    "rolled_back_by" UUID NOT NULL,
    "rolled_back_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "model_deployment_rollback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_observation_link" (
    "id" UUID NOT NULL,
    "deployment_id" UUID NOT NULL,
    "model_version_id" UUID NOT NULL,
    "observation_id" UUID NOT NULL,
    "artifact_id" UUID NOT NULL,
    "purpose" "ModelObservationPurpose" NOT NULL,
    "represented_time" TIMESTAMPTZ(3) NOT NULL,
    "inference_time" TIMESTAMPTZ(3) NOT NULL,
    "producer_confidence" DECIMAL(8,6),
    "output_contract_version" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "model_observation_link_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_technical_failure" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "operation" TEXT NOT NULL,
    "subject_type" TEXT NOT NULL,
    "subject_id" UUID,
    "error_code" TEXT NOT NULL,
    "sanitized_message" TEXT NOT NULL,
    "retryable" BOOLEAN NOT NULL DEFAULT false,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolved_at" TIMESTAMPTZ(3),

    CONSTRAINT "model_technical_failure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_drift_assessment" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "deployment_id" UUID NOT NULL,
    "drift_type" "ModelDriftType" NOT NULL,
    "outcome" "ModelDriftOutcome" NOT NULL,
    "baseline" JSONB NOT NULL,
    "current_window" JSONB NOT NULL,
    "magnitude" DECIMAL(20,8),
    "threshold" DECIMAL(20,8),
    "limitations" JSONB,
    "assessed_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "model_drift_assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_comparison" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "active_observation_id" UUID NOT NULL,
    "shadow_observation_id" UUID NOT NULL,
    "artifact_id" UUID NOT NULL,
    "camera_id" UUID NOT NULL,
    "zone_id" UUID NOT NULL,
    "represented_time" TIMESTAMPTZ(3) NOT NULL,
    "count_difference" DECIMAL(20,6),
    "candidate_state_difference" INTEGER,
    "confidence_difference" DECIMAL(10,8),
    "latency_difference_ms" DECIMAL(12,3),
    "failure_difference" JSONB,
    "same_artifact_dependency" BOOLEAN NOT NULL DEFAULT true,
    "validation_record_ids" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "model_comparison_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_event_payload" (
    "id" UUID NOT NULL,
    "audit_event_id" UUID NOT NULL,
    "redacted_payload" JSONB NOT NULL,
    "payload_hash" TEXT NOT NULL,
    "schema_version" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_event_payload_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_actor_snapshot" (
    "id" UUID NOT NULL,
    "audit_event_id" UUID NOT NULL,
    "actor_id" UUID,
    "actor_type" TEXT NOT NULL,
    "impersonated" BOOLEAN NOT NULL DEFAULT false,
    "service_identity" TEXT,
    "role_codes" TEXT[],
    "snapshot" JSONB NOT NULL,

    CONSTRAINT "audit_actor_snapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_resource_reference" (
    "id" UUID NOT NULL,
    "audit_event_id" UUID NOT NULL,
    "resource_type" TEXT NOT NULL,
    "resource_id" TEXT NOT NULL,
    "relation" TEXT NOT NULL,
    "integrity_hash" TEXT,

    CONSTRAINT "audit_resource_reference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_integrity_link" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "audit_event_id" UUID NOT NULL,
    "segment_key" TEXT NOT NULL,
    "sequence_number" BIGINT NOT NULL,
    "previous_hash" TEXT,
    "current_hash" TEXT NOT NULL,
    "canonical_version" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_integrity_link_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_access_record" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "actor_id" UUID,
    "purpose" TEXT NOT NULL,
    "resource_type" TEXT NOT NULL,
    "resource_id" TEXT,
    "authorization_result" TEXT NOT NULL,
    "source_ip_class" TEXT,
    "user_agent_class" TEXT,
    "accessed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_access_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_export" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "requested_by" UUID NOT NULL,
    "format" TEXT NOT NULL,
    "filters" JSONB NOT NULL,
    "privacy_classification" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "manifest" JSONB,
    "content_hash" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ(3),

    CONSTRAINT "audit_export_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_retention_record" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "scope" JSONB NOT NULL,
    "action" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "tombstone" JSONB,
    "applied_by" UUID NOT NULL,
    "applied_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_retention_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trace_node" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "node_type" TEXT NOT NULL,
    "resource_id" TEXT NOT NULL,
    "representation_type" TEXT NOT NULL,
    "authoritative" BOOLEAN NOT NULL DEFAULT true,
    "integrity_hash" TEXT,
    "occurred_at" TIMESTAMPTZ(3),
    "metadata" JSONB,

    CONSTRAINT "trace_node_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trace_edge" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "from_node_id" UUID NOT NULL,
    "to_node_id" UUID NOT NULL,
    "edge_type" TEXT NOT NULL,
    "authoritative" BOOLEAN NOT NULL DEFAULT true,
    "metadata" JSONB,

    CONSTRAINT "trace_edge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trace_graph_projection" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "root_type" TEXT NOT NULL,
    "root_id" TEXT NOT NULL,
    "status" "TraceProjectionStatus" NOT NULL,
    "node_count" INTEGER NOT NULL,
    "edge_count" INTEGER NOT NULL,
    "conformance_issues" JSONB NOT NULL,
    "projection_hash" TEXT NOT NULL,
    "projected_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trace_graph_projection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trace_projection_checkpoint" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "projector" TEXT NOT NULL,
    "cursor" JSONB NOT NULL,
    "heartbeat_at" TIMESTAMPTZ(3) NOT NULL,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "trace_projection_checkpoint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trace_projection_failure" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "root_type" TEXT NOT NULL,
    "root_id" TEXT,
    "code" TEXT NOT NULL,
    "sanitized_message" TEXT NOT NULL,
    "retryable" BOOLEAN NOT NULL DEFAULT true,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trace_projection_failure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trace_export" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "root_type" TEXT NOT NULL,
    "root_id" TEXT NOT NULL,
    "format" TEXT NOT NULL,
    "privacy_classification" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "manifest" JSONB,
    "content_hash" TEXT,
    "requested_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ(3),

    CONSTRAINT "trace_export_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "replay_run" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "replay_type" "ReplayType" NOT NULL,
    "status" "ReplayStatus" NOT NULL,
    "target_reasoning_episode_id" UUID NOT NULL,
    "label" TEXT,
    "non_operational" BOOLEAN NOT NULL DEFAULT true,
    "idempotency_key" TEXT NOT NULL,
    "requested_by" UUID NOT NULL,
    "correlation_id" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ(3),

    CONSTRAINT "replay_run_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "replay_request" (
    "id" UUID NOT NULL,
    "replay_run_id" UUID NOT NULL,
    "alternatives" JSONB,
    "requested_precision" INTEGER NOT NULL DEFAULT 8,
    "numeric_tolerance" DECIMAL(20,12) NOT NULL DEFAULT 0.00000001,
    "inclusion_policy" JSONB,

    CONSTRAINT "replay_request_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "replay_basis" (
    "id" UUID NOT NULL,
    "replay_run_id" UUID NOT NULL,
    "reference_time" TIMESTAMPTZ(3) NOT NULL,
    "configuration_bundle_id" UUID NOT NULL,
    "configuration_bundle_hash" TEXT NOT NULL,
    "zone_version_id" UUID,
    "capacity_version_id" UUID,
    "evidence_cutoff" TIMESTAMPTZ(3),
    "basis_hash" TEXT NOT NULL,
    "assembled_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "replay_basis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "replay_basis_item" (
    "id" UUID NOT NULL,
    "replay_basis_id" UUID NOT NULL,
    "item_type" TEXT NOT NULL,
    "item_id" TEXT NOT NULL,
    "inclusion" TEXT NOT NULL,
    "integrity_hash" TEXT,
    "ordinal" INTEGER NOT NULL,
    "metadata" JSONB,

    CONSTRAINT "replay_basis_item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "replay_method_reference" (
    "id" UUID NOT NULL,
    "replay_run_id" UUID NOT NULL,
    "method_type" TEXT NOT NULL,
    "historical_version" TEXT NOT NULL,
    "replay_version" TEXT NOT NULL,
    "exact_match" BOOLEAN NOT NULL,

    CONSTRAINT "replay_method_reference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "replay_configuration_reference" (
    "id" UUID NOT NULL,
    "replay_run_id" UUID NOT NULL,
    "historical_bundle_id" UUID NOT NULL,
    "replay_bundle_id" UUID NOT NULL,
    "exact_match" BOOLEAN NOT NULL,

    CONSTRAINT "replay_configuration_reference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "replay_knowledge_reference" (
    "id" UUID NOT NULL,
    "replay_run_id" UUID NOT NULL,
    "knowledge_version_id" UUID NOT NULL,
    "usage_id" UUID,
    "historical" BOOLEAN NOT NULL,
    "included" BOOLEAN NOT NULL,
    "reason" TEXT NOT NULL,

    CONSTRAINT "replay_knowledge_reference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "replay_execution_step" (
    "id" UUID NOT NULL,
    "replay_run_id" UUID NOT NULL,
    "ordinal" INTEGER NOT NULL,
    "step_type" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "input_hash" TEXT,
    "output_hash" TEXT,
    "details" JSONB,
    "started_at" TIMESTAMPTZ(3) NOT NULL,
    "completed_at" TIMESTAMPTZ(3),

    CONSTRAINT "replay_execution_step_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "replay_result" (
    "id" UUID NOT NULL,
    "replay_run_id" UUID NOT NULL,
    "outcome_type" "ReplayOutcomeType" NOT NULL,
    "result" JSONB NOT NULL,
    "result_hash" TEXT NOT NULL,
    "limitations" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "replay_result_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "replay_outcome" (
    "id" UUID NOT NULL,
    "replay_run_id" UUID NOT NULL,
    "historical_outcome_type" TEXT NOT NULL,
    "historical_outcome_id" UUID NOT NULL,
    "replay_outcome_type" TEXT NOT NULL,
    "replay_candidate_state" TEXT,
    "non_operational_label" TEXT NOT NULL,
    "summary" JSONB NOT NULL,

    CONSTRAINT "replay_outcome_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "replay_comparison" (
    "id" UUID NOT NULL,
    "replay_run_id" UUID NOT NULL,
    "match" BOOLEAN NOT NULL,
    "compared_fields" INTEGER NOT NULL,
    "difference_count" INTEGER NOT NULL,
    "tolerance" DECIMAL(20,12) NOT NULL,
    "summary" JSONB NOT NULL,

    CONSTRAINT "replay_comparison_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "replay_difference" (
    "id" UUID NOT NULL,
    "replay_run_id" UUID NOT NULL,
    "dimension" TEXT NOT NULL,
    "historical_value" JSONB,
    "replay_value" JSONB,
    "difference_type" TEXT NOT NULL,
    "materiality" TEXT NOT NULL,
    "explanation" TEXT NOT NULL,

    CONSTRAINT "replay_difference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "replay_technical_failure" (
    "id" UUID NOT NULL,
    "replay_run_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "sanitized_message" TEXT NOT NULL,
    "retryable" BOOLEAN NOT NULL DEFAULT false,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "replay_technical_failure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "replay_integrity_verification" (
    "id" UUID NOT NULL,
    "replay_run_id" UUID NOT NULL,
    "status" "AuditVerificationStatus" NOT NULL,
    "checks" JSONB NOT NULL,
    "verified_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "replay_integrity_verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analytics_query_definition" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "definition" JSONB NOT NULL,
    "time_scope" JSONB NOT NULL,
    "filters" JSONB NOT NULL,
    "metric_codes" JSONB NOT NULL,
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "analytics_query_definition_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analytics_execution" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "query_definition_id" UUID NOT NULL,
    "cohort_id" UUID,
    "status" "AnalyticsExecutionStatus" NOT NULL DEFAULT 'PENDING',
    "idempotency_key" TEXT NOT NULL,
    "started_at" TIMESTAMPTZ(3),
    "completed_at" TIMESTAMPTZ(3),
    "source_record_count" INTEGER,
    "limitations" JSONB,
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "analytics_execution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analytics_result" (
    "id" UUID NOT NULL,
    "execution_id" UUID NOT NULL,
    "result_kind" TEXT NOT NULL,
    "result" JSONB NOT NULL,
    "content_hash" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "analytics_result_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analytics_metric_definition" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "definition" TEXT NOT NULL,
    "numerator_definition" TEXT,
    "denominator_definition" TEXT,
    "unit" TEXT NOT NULL,
    "no_data_semantics" TEXT NOT NULL,
    "dimensions" JSONB NOT NULL,
    "version" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "analytics_metric_definition_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analytics_metric_value" (
    "id" UUID NOT NULL,
    "result_id" UUID NOT NULL,
    "metric_definition_id" UUID NOT NULL,
    "numerator" DECIMAL(24,8),
    "denominator" DECIMAL(24,8),
    "value" DECIMAL(24,8),
    "no_data" BOOLEAN NOT NULL DEFAULT false,
    "dimensions" JSONB NOT NULL,
    "limitations" JSONB,

    CONSTRAINT "analytics_metric_value_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analytics_dimension" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "definition" TEXT NOT NULL,
    "allowed_values" JSONB,

    CONSTRAINT "analytics_dimension_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analytics_snapshot" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "scope_hash" TEXT NOT NULL,
    "as_of" TIMESTAMPTZ(3) NOT NULL,
    "payload" JSONB NOT NULL,
    "content_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "analytics_snapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "research_cohort" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "definition" JSONB NOT NULL,
    "integrity_hash" TEXT NOT NULL,
    "locked_at" TIMESTAMPTZ(3),
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "research_cohort_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "research_export" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "execution_id" UUID,
    "format" "AnalyticsExportFormat" NOT NULL,
    "status" TEXT NOT NULL,
    "manifest" JSONB NOT NULL,
    "privacy_status" TEXT NOT NULL,
    "content_hash" TEXT,
    "object_key" TEXT,
    "requested_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ(3),

    CONSTRAINT "research_export_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conformance_rule" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "profile" "ConformanceProfile" NOT NULL,
    "critical" BOOLEAN NOT NULL DEFAULT false,
    "waivable" BOOLEAN NOT NULL DEFAULT true,
    "description" TEXT NOT NULL,

    CONSTRAINT "conformance_rule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conformance_rule_version" (
    "id" UUID NOT NULL,
    "rule_id" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "executable_definition" JSONB NOT NULL,
    "effective_at" TIMESTAMPTZ(3) NOT NULL,
    "integrity_hash" TEXT NOT NULL,

    CONSTRAINT "conformance_rule_version_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conformance_run" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "profile" "ConformanceProfile" NOT NULL,
    "status" TEXT NOT NULL,
    "idempotency_key" TEXT NOT NULL,
    "started_at" TIMESTAMPTZ(3),
    "completed_at" TIMESTAMPTZ(3),
    "requested_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "conformance_run_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conformance_result" (
    "id" UUID NOT NULL,
    "run_id" UUID NOT NULL,
    "rule_version_id" UUID NOT NULL,
    "outcome" "ConformanceOutcome" NOT NULL,
    "summary" TEXT NOT NULL,
    "details" JSONB NOT NULL,
    "evidence_count" INTEGER NOT NULL DEFAULT 0,
    "evaluated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "conformance_result_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conformance_evidence" (
    "id" UUID NOT NULL,
    "result_id" UUID NOT NULL,
    "resource_type" TEXT NOT NULL,
    "resource_id" TEXT,
    "assertion" JSONB NOT NULL,
    "integrity_hash" TEXT NOT NULL,

    CONSTRAINT "conformance_evidence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conformance_issue" (
    "id" UUID NOT NULL,
    "result_id" UUID NOT NULL,
    "severity" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "remediation_reference" TEXT,

    CONSTRAINT "conformance_issue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conformance_waiver" (
    "id" UUID NOT NULL,
    "result_id" UUID NOT NULL,
    "reason" TEXT NOT NULL,
    "scope" JSONB NOT NULL,
    "approver_id" UUID NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "risk" TEXT NOT NULL,
    "remediation_reference" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "conformance_waiver_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "golden_scenario" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "golden_scenario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "golden_scenario_version" (
    "id" UUID NOT NULL,
    "scenario_id" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "fixture" JSONB NOT NULL,
    "expected_result" JSONB NOT NULL,
    "integrity_hash" TEXT NOT NULL,

    CONSTRAINT "golden_scenario_version_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "golden_scenario_run" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "scenario_version_id" UUID NOT NULL,
    "status" "GoldenScenarioRunStatus" NOT NULL DEFAULT 'PENDING',
    "isolated_namespace" TEXT NOT NULL,
    "idempotency_key" TEXT NOT NULL,
    "result" JSONB,
    "started_at" TIMESTAMPTZ(3),
    "completed_at" TIMESTAMPTZ(3),
    "requested_by" UUID NOT NULL,

    CONSTRAINT "golden_scenario_run_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "golden_scenario_step_result" (
    "id" UUID NOT NULL,
    "run_id" UUID NOT NULL,
    "ordinal" INTEGER NOT NULL,
    "step_code" TEXT NOT NULL,
    "outcome" "ConformanceOutcome" NOT NULL,
    "actual" JSONB NOT NULL,
    "expected" JSONB NOT NULL,
    "message" TEXT NOT NULL,

    CONSTRAINT "golden_scenario_step_result_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "release_gate_assessment" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "release_identifier" TEXT NOT NULL,
    "status" "ReleaseGateStatus" NOT NULL,
    "inputs" JSONB NOT NULL,
    "checks" JSONB NOT NULL,
    "blocking_reasons" JSONB NOT NULL,
    "warnings" JSONB NOT NULL,
    "content_hash" TEXT NOT NULL,
    "assessed_by" UUID NOT NULL,
    "assessed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "release_gate_assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "research_technical_failure" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "subsystem" TEXT NOT NULL,
    "operation" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "sanitized_message" TEXT NOT NULL,
    "retryable" BOOLEAN NOT NULL DEFAULT false,
    "correlation_id" TEXT,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "research_technical_failure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "data_classification_registry" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "default_retention_days" INTEGER,
    "public_eligible" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "data_classification_registry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "privacy_notice_version" (
    "id" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "content_hash" TEXT NOT NULL,
    "effective_at" TIMESTAMPTZ(3) NOT NULL,
    "retired_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "privacy_notice_version_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "data_subject_request" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "requester_user_id" UUID,
    "type" "PrivacyRequestType" NOT NULL,
    "status" "PrivacyRequestStatus" NOT NULL DEFAULT 'SUBMITTED',
    "reason" TEXT NOT NULL,
    "scope" JSONB NOT NULL,
    "legal_basis" TEXT,
    "authority_reference" TEXT,
    "submitted_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ(3),
    "limitations" JSONB NOT NULL DEFAULT '[]',
    "integrity_hash" TEXT NOT NULL,

    CONSTRAINT "data_subject_request_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "retention_policy" (
    "id" UUID NOT NULL,
    "tenant_id" UUID,
    "code" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "resource_type" TEXT NOT NULL,
    "classification" TEXT NOT NULL,
    "retention_days" INTEGER NOT NULL,
    "action" "RetentionAction" NOT NULL,
    "preserve_tombstone" BOOLEAN NOT NULL DEFAULT true,
    "configuration_version_id" UUID,
    "effective_at" TIMESTAMPTZ(3) NOT NULL,
    "expires_at" TIMESTAMPTZ(3),
    "integrity_hash" TEXT NOT NULL,

    CONSTRAINT "retention_policy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "retention_run" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "policy_id" UUID NOT NULL,
    "dry_run" BOOLEAN NOT NULL DEFAULT true,
    "status" TEXT NOT NULL,
    "idempotency_key" TEXT NOT NULL,
    "examined_count" INTEGER NOT NULL DEFAULT 0,
    "action_count" INTEGER NOT NULL DEFAULT 0,
    "failure_count" INTEGER NOT NULL DEFAULT 0,
    "started_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ(3),
    "requested_by" UUID NOT NULL,

    CONSTRAINT "retention_run_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "backup_record" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "status" TEXT NOT NULL,
    "manifest" JSONB NOT NULL,
    "content_hash" TEXT NOT NULL,
    "encrypted" BOOLEAN NOT NULL DEFAULT false,
    "application_version" TEXT NOT NULL,
    "migration_level" TEXT NOT NULL,
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "verified_at" TIMESTAMPTZ(3),

    CONSTRAINT "backup_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "release_baseline" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "semantic_version" TEXT NOT NULL,
    "source_revision" TEXT NOT NULL,
    "package_lock_hash" TEXT NOT NULL,
    "docker_image_digest" TEXT,
    "migration_set" JSONB NOT NULL DEFAULT '[]',
    "schema_version" TEXT NOT NULL,
    "api_schema_version" TEXT NOT NULL,
    "dataset_schema_version" TEXT NOT NULL,
    "configuration_release_id" UUID,
    "method_versions" JSONB NOT NULL DEFAULT '[]',
    "active_knowledge_summary" JSONB NOT NULL DEFAULT '{}',
    "model_deployments" JSONB NOT NULL DEFAULT '[]',
    "conformance_run_id" UUID,
    "golden_scenario_run_id" UUID,
    "security_scan_result" JSONB NOT NULL DEFAULT '{}',
    "backup_verification" JSONB NOT NULL DEFAULT '{}',
    "sbom_reference" TEXT,
    "environment" TEXT NOT NULL,
    "status" "ReleaseBaselineStatus" NOT NULL DEFAULT 'DRAFT',
    "content_hash" TEXT NOT NULL,
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approved_at" TIMESTAMPTZ(3),

    CONSTRAINT "release_baseline_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "release_component" (
    "id" UUID NOT NULL,
    "release_id" UUID NOT NULL,
    "component_type" TEXT NOT NULL,
    "component_identity" TEXT NOT NULL,
    "integrity_hash" TEXT NOT NULL,
    "metadata" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "release_component_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "release_approval" (
    "id" UUID NOT NULL,
    "release_id" UUID NOT NULL,
    "approver_id" UUID NOT NULL,
    "decision" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "decided_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "release_approval_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "release_deployment_record" (
    "id" UUID NOT NULL,
    "release_id" UUID NOT NULL,
    "environment" TEXT NOT NULL,
    "image_digest" TEXT NOT NULL,
    "deployed_by" UUID NOT NULL,
    "deployed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL,

    CONSTRAINT "release_deployment_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "release_rollback_record" (
    "id" UUID NOT NULL,
    "release_id" UUID NOT NULL,
    "target_release_id" UUID NOT NULL,
    "reason" TEXT NOT NULL,
    "rolled_back_by" UUID NOT NULL,
    "rolled_back_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "release_rollback_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_DatasetDuplicateGroupToDatasetSample" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "tenant_slug_key" ON "tenant"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "user_tenant_id_email_key" ON "user"("tenant_id", "email");

-- CreateIndex
CREATE UNIQUE INDEX "role_name_key" ON "role"("name");

-- CreateIndex
CREATE UNIQUE INDEX "permission_name_key" ON "permission"("name");

-- CreateIndex
CREATE UNIQUE INDEX "user_role_user_id_role_id_key" ON "user_role"("user_id", "role_id");

-- CreateIndex
CREATE UNIQUE INDEX "role_permission_role_id_permission_id_key" ON "role_permission"("role_id", "permission_id");

-- CreateIndex
CREATE UNIQUE INDEX "session_token_hash_key" ON "session"("token_hash");

-- CreateIndex
CREATE INDEX "session_user_id_idx" ON "session"("user_id");

-- CreateIndex
CREATE INDEX "session_token_hash_idx" ON "session"("token_hash");

-- CreateIndex
CREATE UNIQUE INDEX "facility_tenant_id_code_key" ON "facility"("tenant_id", "code");

-- CreateIndex
CREATE UNIQUE INDEX "parking_zone_facility_id_stable_key_key" ON "parking_zone"("facility_id", "stable_key");

-- CreateIndex
CREATE INDEX "zone_version_zone_id_lifecycle_effective_from_idx" ON "zone_version"("zone_id", "lifecycle", "effective_from");

-- CreateIndex
CREATE UNIQUE INDEX "zone_version_zone_id_version_number_key" ON "zone_version"("zone_id", "version_number");

-- CreateIndex
CREATE INDEX "zone_capacity_version_zone_id_lifecycle_effective_from_idx" ON "zone_capacity_version"("zone_id", "lifecycle", "effective_from");

-- CreateIndex
CREATE UNIQUE INDEX "zone_capacity_version_zone_id_version_number_key" ON "zone_capacity_version"("zone_id", "version_number");

-- CreateIndex
CREATE INDEX "operational_mode_record_zone_id_lifecycle_effective_from_idx" ON "operational_mode_record"("zone_id", "lifecycle", "effective_from");

-- CreateIndex
CREATE UNIQUE INDEX "artifact_version_artifact_id_version_number_key" ON "artifact_version"("artifact_id", "version_number");

-- CreateIndex
CREATE UNIQUE INDEX "artifact_storage_reference_bucket_object_key_key" ON "artifact_storage_reference"("bucket", "object_key");

-- CreateIndex
CREATE INDEX "observation_tenant_id_represented_time_idx" ON "observation"("tenant_id", "represented_time");

-- CreateIndex
CREATE INDEX "observation_producer_id_recorded_time_idx" ON "observation"("producer_id", "recorded_time");

-- CreateIndex
CREATE INDEX "observation_observation_mode_represented_time_idx" ON "observation"("observation_mode", "represented_time");

-- CreateIndex
CREATE INDEX "observation_claim_observation_id_claim_type_idx" ON "observation_claim"("observation_id", "claim_type");

-- CreateIndex
CREATE UNIQUE INDEX "observation_correction_relation_original_observation_id_cor_key" ON "observation_correction_relation"("original_observation_id", "correction_observation_id");

-- CreateIndex
CREATE INDEX "observation_withdrawal_observation_id_withdrawn_at_idx" ON "observation_withdrawal"("observation_id", "withdrawn_at");

-- CreateIndex
CREATE INDEX "observation_target_assertion_facility_id_zone_id_idx" ON "observation_target_assertion"("facility_id", "zone_id");

-- CreateIndex
CREATE UNIQUE INDEX "observation_submission_idempotency_key_key" ON "observation_submission"("idempotency_key");

-- CreateIndex
CREATE UNIQUE INDEX "observation_artifact_reference_observation_id_artifact_id_key" ON "observation_artifact_reference"("observation_id", "artifact_id");

-- CreateIndex
CREATE INDEX "contributor_geofence_assessment_tenant_id_actor_user_id_eva_idx" ON "contributor_geofence_assessment"("tenant_id", "actor_user_id", "evaluated_at");

-- CreateIndex
CREATE INDEX "contributor_safety_assessment_tenant_id_actor_user_id_asses_idx" ON "contributor_safety_assessment"("tenant_id", "actor_user_id", "assessed_at");

-- CreateIndex
CREATE INDEX "qualification_episode_tenant_id_started_at_idx" ON "qualification_episode"("tenant_id", "started_at");

-- CreateIndex
CREATE INDEX "qualification_episode_observation_id_purpose_idx" ON "qualification_episode"("observation_id", "purpose");

-- CreateIndex
CREATE INDEX "qualification_record_observation_id_purpose_idx" ON "qualification_record"("observation_id", "purpose");

-- CreateIndex
CREATE INDEX "qualification_record_outcome_completed_at_idx" ON "qualification_record"("outcome", "completed_at");

-- CreateIndex
CREATE UNIQUE INDEX "qualification_record_episode_id_claim_id_key" ON "qualification_record"("episode_id", "claim_id");

-- CreateIndex
CREATE INDEX "qualification_limitation_qualification_record_id_idx" ON "qualification_limitation"("qualification_record_id");

-- CreateIndex
CREATE INDEX "qualification_rule_execution_qualification_record_id_rule_c_idx" ON "qualification_rule_execution"("qualification_record_id", "rule_code");

-- CreateIndex
CREATE UNIQUE INDEX "qualification_purpose_code_key" ON "qualification_purpose"("code");

-- CreateIndex
CREATE UNIQUE INDEX "qualification_technical_failure_episode_id_key" ON "qualification_technical_failure"("episode_id");

-- CreateIndex
CREATE UNIQUE INDEX "evidence_qualification_record_id_key" ON "evidence"("qualification_record_id");

-- CreateIndex
CREATE INDEX "evidence_tenant_id_represented_time_id_idx" ON "evidence"("tenant_id", "represented_time", "id");

-- CreateIndex
CREATE INDEX "evidence_facility_id_represented_time_id_idx" ON "evidence"("facility_id", "represented_time", "id");

-- CreateIndex
CREATE INDEX "evidence_zone_id_purpose_represented_time_id_idx" ON "evidence"("zone_id", "purpose", "represented_time", "id");

-- CreateIndex
CREATE INDEX "evidence_producer_id_established_at_id_idx" ON "evidence"("producer_id", "established_at", "id");

-- CreateIndex
CREATE INDEX "evidence_lifecycle_established_at_id_idx" ON "evidence"("lifecycle", "established_at", "id");

-- CreateIndex
CREATE INDEX "evidence_artifact_reference_artifact_id_evidence_id_idx" ON "evidence_artifact_reference"("artifact_id", "evidence_id");

-- CreateIndex
CREATE UNIQUE INDEX "evidence_artifact_reference_evidence_id_artifact_id_key" ON "evidence_artifact_reference"("evidence_id", "artifact_id");

-- CreateIndex
CREATE UNIQUE INDEX "evidence_supersession_relation_superseding_evidence_id_supe_key" ON "evidence_supersession_relation"("superseding_evidence_id", "superseded_evidence_id");

-- CreateIndex
CREATE INDEX "evidence_redaction_evidence_id_redacted_at_idx" ON "evidence_redaction"("evidence_id", "redacted_at");

-- CreateIndex
CREATE INDEX "evaluation_context_tenant_id_reference_time_id_idx" ON "evaluation_context"("tenant_id", "reference_time", "id");

-- CreateIndex
CREATE INDEX "evaluation_context_zone_id_purpose_reference_time_idx" ON "evaluation_context"("zone_id", "purpose", "reference_time");

-- CreateIndex
CREATE INDEX "evaluation_result_evidence_id_completed_at_idx" ON "evaluation_result"("evidence_id", "completed_at");

-- CreateIndex
CREATE INDEX "evaluation_result_status_completed_at_idx" ON "evaluation_result"("status", "completed_at");

-- CreateIndex
CREATE UNIQUE INDEX "evaluation_result_context_id_evidence_id_key" ON "evaluation_result"("context_id", "evidence_id");

-- CreateIndex
CREATE UNIQUE INDEX "evaluation_factor_result_id_factor_code_key" ON "evaluation_factor"("result_id", "factor_code");

-- CreateIndex
CREATE INDEX "evaluation_limitation_result_id_idx" ON "evaluation_limitation"("result_id");

-- CreateIndex
CREATE UNIQUE INDEX "freshness_assessment_result_id_key" ON "freshness_assessment"("result_id");

-- CreateIndex
CREATE UNIQUE INDEX "contextual_reliability_assessment_result_id_key" ON "contextual_reliability_assessment"("result_id");

-- CreateIndex
CREATE UNIQUE INDEX "potential_influence_assessment_result_id_key" ON "potential_influence_assessment"("result_id");

-- CreateIndex
CREATE INDEX "evaluation_technical_failure_context_id_idx" ON "evaluation_technical_failure"("context_id");

-- CreateIndex
CREATE INDEX "knowledge_usage_reference_result_id_idx" ON "knowledge_usage_reference"("result_id");

-- CreateIndex
CREATE INDEX "comparability_assessment_context_id_outcome_idx" ON "comparability_assessment"("context_id", "outcome");

-- CreateIndex
CREATE UNIQUE INDEX "comparability_assessment_context_id_left_result_id_right_re_key" ON "comparability_assessment"("context_id", "left_result_id", "right_result_id");

-- CreateIndex
CREATE UNIQUE INDEX "conflict_relation_comparability_id_key" ON "conflict_relation"("comparability_id");

-- CreateIndex
CREATE INDEX "conflict_relation_context_id_severity_idx" ON "conflict_relation"("context_id", "severity");

-- CreateIndex
CREATE UNIQUE INDEX "conflict_relation_context_id_left_evidence_id_right_evidenc_key" ON "conflict_relation"("context_id", "left_evidence_id", "right_evidence_id");

-- CreateIndex
CREATE UNIQUE INDEX "conflict_assessment_relation_id_factor_code_key" ON "conflict_assessment"("relation_id", "factor_code");

-- CreateIndex
CREATE INDEX "dependency_relation_context_id_dependency_type_idx" ON "dependency_relation"("context_id", "dependency_type");

-- CreateIndex
CREATE INDEX "dependency_relation_context_id_information_group_key_idx" ON "dependency_relation"("context_id", "information_group_key");

-- CreateIndex
CREATE UNIQUE INDEX "dependency_relation_context_id_left_evidence_id_right_evide_key" ON "dependency_relation"("context_id", "left_evidence_id", "right_evidence_id", "dependency_type");

-- CreateIndex
CREATE UNIQUE INDEX "dependency_assessment_relation_id_factor_code_key" ON "dependency_assessment"("relation_id", "factor_code");

-- CreateIndex
CREATE INDEX "information_origin_origin_type_origin_reference_idx" ON "information_origin"("origin_type", "origin_reference");

-- CreateIndex
CREATE UNIQUE INDEX "information_origin_evidence_id_origin_type_origin_reference_key" ON "information_origin"("evidence_id", "origin_type", "origin_reference");

-- CreateIndex
CREATE INDEX "exposure_relation_evidence_id_exposure_type_idx" ON "exposure_relation"("evidence_id", "exposure_type");

-- CreateIndex
CREATE UNIQUE INDEX "configuration_item_key_key" ON "configuration_item"("key");

-- CreateIndex
CREATE UNIQUE INDEX "configuration_version_item_id_version_number_key" ON "configuration_version"("item_id", "version_number");

-- CreateIndex
CREATE UNIQUE INDEX "configuration_bundle_content_hash_key" ON "configuration_bundle"("content_hash");

-- CreateIndex
CREATE UNIQUE INDEX "configuration_bundle_entry_bundle_id_version_id_key" ON "configuration_bundle_entry"("bundle_id", "version_id");

-- CreateIndex
CREATE INDEX "audit_event_actor_id_occurred_at_idx" ON "audit_event"("actor_id", "occurred_at");

-- CreateIndex
CREATE INDEX "audit_event_resource_type_resource_id_idx" ON "audit_event"("resource_type", "resource_id");

-- CreateIndex
CREATE UNIQUE INDEX "system_metadata_key_key" ON "system_metadata"("key");

-- CreateIndex
CREATE UNIQUE INDEX "migration_marker_name_key" ON "migration_marker"("name");

-- CreateIndex
CREATE INDEX "outbox_event_status_next_attempt_at_idx" ON "outbox_event"("status", "next_attempt_at");

-- CreateIndex
CREATE INDEX "idempotency_record_scope_key_payload_hash_idx" ON "idempotency_record"("scope", "key", "payload_hash");

-- CreateIndex
CREATE UNIQUE INDEX "idempotency_record_scope_key_key" ON "idempotency_record"("scope", "key");

-- CreateIndex
CREATE INDEX "reasoning_episode_tenant_id_reference_time_id_idx" ON "reasoning_episode"("tenant_id", "reference_time", "id");

-- CreateIndex
CREATE INDEX "reasoning_episode_zone_id_purpose_reference_time_idx" ON "reasoning_episode"("zone_id", "purpose", "reference_time");

-- CreateIndex
CREATE UNIQUE INDEX "reasoning_basis_snapshot_episode_id_key" ON "reasoning_basis_snapshot"("episode_id");

-- CreateIndex
CREATE INDEX "current_evidence_membership_episode_id_membership_idx" ON "current_evidence_membership"("episode_id", "membership");

-- CreateIndex
CREATE UNIQUE INDEX "current_evidence_membership_episode_id_evidence_id_key" ON "current_evidence_membership"("episode_id", "evidence_id");

-- CreateIndex
CREATE UNIQUE INDEX "evidence_exclusion_episode_id_evidence_id_key" ON "evidence_exclusion"("episode_id", "evidence_id");

-- CreateIndex
CREATE UNIQUE INDEX "dependency_group_episode_id_group_key_key" ON "dependency_group"("episode_id", "group_key");

-- CreateIndex
CREATE UNIQUE INDEX "dependency_group_membership_group_id_evidence_id_key" ON "dependency_group_membership"("group_id", "evidence_id");

-- CreateIndex
CREATE UNIQUE INDEX "evidence_support_vector_episode_id_evidence_id_key" ON "evidence_support_vector"("episode_id", "evidence_id");

-- CreateIndex
CREATE UNIQUE INDEX "effective_contribution_episode_id_evidence_id_key" ON "effective_contribution"("episode_id", "evidence_id");

-- CreateIndex
CREATE UNIQUE INDEX "candidate_state_aggregate_support_episode_id_state_key" ON "candidate_state_aggregate_support"("episode_id", "state");

-- CreateIndex
CREATE UNIQUE INDEX "candidate_state_normalized_support_episode_id_state_key" ON "candidate_state_normalized_support"("episode_id", "state");

-- CreateIndex
CREATE INDEX "reasoning_diagnostic_episode_id_code_idx" ON "reasoning_diagnostic"("episode_id", "code");

-- CreateIndex
CREATE UNIQUE INDEX "sufficiency_result_episode_id_key" ON "sufficiency_result"("episode_id");

-- CreateIndex
CREATE INDEX "sufficiency_result_outcome_assessed_at_idx" ON "sufficiency_result"("outcome", "assessed_at");

-- CreateIndex
CREATE UNIQUE INDEX "sufficiency_criterion_result_result_id_criterion_code_key" ON "sufficiency_criterion_result"("result_id", "criterion_code");

-- CreateIndex
CREATE INDEX "sufficiency_reason_result_id_code_idx" ON "sufficiency_reason"("result_id", "code");

-- CreateIndex
CREATE UNIQUE INDEX "single_source_fallback_assessment_result_id_key" ON "single_source_fallback_assessment"("result_id");

-- CreateIndex
CREATE UNIQUE INDEX "sufficiency_technical_failure_result_id_key" ON "sufficiency_technical_failure"("result_id");

-- CreateIndex
CREATE UNIQUE INDEX "reasoning_official_outcome_episode_id_key" ON "reasoning_official_outcome"("episode_id");

-- CreateIndex
CREATE UNIQUE INDEX "estimate_official_outcome_id_key" ON "estimate"("official_outcome_id");

-- CreateIndex
CREATE UNIQUE INDEX "estimate_reasoning_episode_id_key" ON "estimate"("reasoning_episode_id");

-- CreateIndex
CREATE INDEX "estimate_tenant_id_reference_time_id_idx" ON "estimate"("tenant_id", "reference_time", "id");

-- CreateIndex
CREATE INDEX "estimate_zone_id_reference_time_idx" ON "estimate"("zone_id", "reference_time");

-- CreateIndex
CREATE UNIQUE INDEX "safe_abstention_official_outcome_id_key" ON "safe_abstention"("official_outcome_id");

-- CreateIndex
CREATE UNIQUE INDEX "safe_abstention_reasoning_episode_id_key" ON "safe_abstention"("reasoning_episode_id");

-- CreateIndex
CREATE INDEX "safe_abstention_tenant_id_reference_time_id_idx" ON "safe_abstention"("tenant_id", "reference_time", "id");

-- CreateIndex
CREATE INDEX "safe_abstention_zone_id_reference_time_idx" ON "safe_abstention"("zone_id", "reference_time");

-- CreateIndex
CREATE UNIQUE INDEX "reasoning_technical_failure_episode_id_key" ON "reasoning_technical_failure"("episode_id");

-- CreateIndex
CREATE INDEX "processing_windows_tenant_id_reference_time_idx" ON "processing_windows"("tenant_id", "reference_time");

-- CreateIndex
CREATE UNIQUE INDEX "processing_windows_zone_id_reference_time_key" ON "processing_windows"("zone_id", "reference_time");

-- CreateIndex
CREATE UNIQUE INDEX "operational_episodes_processing_window_id_key" ON "operational_episodes"("processing_window_id");

-- CreateIndex
CREATE UNIQUE INDEX "operational_episodes_reasoning_episode_id_key" ON "operational_episodes"("reasoning_episode_id");

-- CreateIndex
CREATE INDEX "operational_episodes_tenant_id_status_idx" ON "operational_episodes"("tenant_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "operational_episodes_zone_id_reference_time_key" ON "operational_episodes"("zone_id", "reference_time");

-- CreateIndex
CREATE UNIQUE INDEX "operational_execution_steps_operational_episode_id_sequence_key" ON "operational_execution_steps"("operational_episode_id", "sequence");

-- CreateIndex
CREATE UNIQUE INDEX "operational_retries_operational_episode_id_attempt_key" ON "operational_retries"("operational_episode_id", "attempt");

-- CreateIndex
CREATE UNIQUE INDEX "late_arrival_assessments_processing_window_id_evidence_id_key" ON "late_arrival_assessments"("processing_window_id", "evidence_id");

-- CreateIndex
CREATE UNIQUE INDEX "episode_locks_lock_key_key" ON "episode_locks"("lock_key");

-- CreateIndex
CREATE UNIQUE INDEX "worker_heartbeats_worker_id_key" ON "worker_heartbeats"("worker_id");

-- CreateIndex
CREATE INDEX "publication_record_zone_id_reference_time_id_idx" ON "publication_record"("zone_id", "reference_time", "id");

-- CreateIndex
CREATE UNIQUE INDEX "publication_record_source_outcome_type_source_outcome_id_key" ON "publication_record"("source_outcome_type", "source_outcome_id");

-- CreateIndex
CREATE UNIQUE INDEX "current_status_projection_zone_id_key" ON "current_status_projection"("zone_id");

-- CreateIndex
CREATE INDEX "current_status_projection_facility_id_reference_time_idx" ON "current_status_projection"("facility_id", "reference_time");

-- CreateIndex
CREATE INDEX "publication_attempt_event_id_attempt_number_idx" ON "publication_attempt"("event_id", "attempt_number");

-- CreateIndex
CREATE INDEX "projection_update_zone_id_occurred_at_idx" ON "projection_update"("zone_id", "occurred_at");

-- CreateIndex
CREATE INDEX "staleness_assessment_zone_id_assessed_at_idx" ON "staleness_assessment"("zone_id", "assessed_at");

-- CreateIndex
CREATE INDEX "publication_technical_failure_resolved_at_next_attempt_at_idx" ON "publication_technical_failure"("resolved_at", "next_attempt_at");

-- CreateIndex
CREATE UNIQUE INDEX "publication_inbox_event_id_key" ON "publication_inbox"("event_id");

-- CreateIndex
CREATE UNIQUE INDEX "camera_active_version_id_key" ON "camera"("active_version_id");

-- CreateIndex
CREATE UNIQUE INDEX "camera_producer_id_key" ON "camera"("producer_id");

-- CreateIndex
CREATE INDEX "camera_facility_id_lifecycle_idx" ON "camera"("facility_id", "lifecycle");

-- CreateIndex
CREATE UNIQUE INDEX "camera_tenant_id_code_key" ON "camera"("tenant_id", "code");

-- CreateIndex
CREATE UNIQUE INDEX "camera_version_camera_id_version_number_key" ON "camera_version"("camera_id", "version_number");

-- CreateIndex
CREATE INDEX "camera_zone_assignment_zone_id_effective_from_idx" ON "camera_zone_assignment"("zone_id", "effective_from");

-- CreateIndex
CREATE INDEX "camera_health_record_camera_id_assessed_at_idx" ON "camera_health_record"("camera_id", "assessed_at");

-- CreateIndex
CREATE UNIQUE INDEX "model_family_tenant_id_code_key" ON "model_family"("tenant_id", "code");

-- CreateIndex
CREATE UNIQUE INDEX "model_version_family_id_version_key" ON "model_version"("family_id", "version");

-- CreateIndex
CREATE UNIQUE INDEX "model_output_contract_model_version_id_schema_version_key" ON "model_output_contract"("model_version_id", "schema_version");

-- CreateIndex
CREATE INDEX "model_deployment_scope_zone_id_idx" ON "model_deployment_scope"("zone_id");

-- CreateIndex
CREATE INDEX "model_runtime_health_deployment_id_assessed_at_idx" ON "model_runtime_health"("deployment_id", "assessed_at");

-- CreateIndex
CREATE INDEX "human_task_tenant_id_status_priority_idx" ON "human_task"("tenant_id", "status", "priority");

-- CreateIndex
CREATE INDEX "human_task_zone_id_status_idx" ON "human_task"("zone_id", "status");

-- CreateIndex
CREATE INDEX "human_task_assignment_assignee_user_id_status_idx" ON "human_task_assignment"("assignee_user_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "human_task_instruction_task_id_sequence_key" ON "human_task_instruction"("task_id", "sequence");

-- CreateIndex
CREATE INDEX "human_task_target_target_type_target_id_idx" ON "human_task_target"("target_type", "target_id");

-- CreateIndex
CREATE INDEX "human_task_response_observation_id_idx" ON "human_task_response"("observation_id");

-- CreateIndex
CREATE UNIQUE INDEX "human_task_attachment_task_id_artifact_id_purpose_key" ON "human_task_attachment"("task_id", "artifact_id", "purpose");

-- CreateIndex
CREATE INDEX "human_task_status_transition_task_id_transitioned_at_idx" ON "human_task_status_transition"("task_id", "transitioned_at");

-- CreateIndex
CREATE INDEX "validation_reference_assignment_tenant_id_target_type_targe_idx" ON "validation_reference_assignment"("tenant_id", "target_type", "target_id");

-- CreateIndex
CREATE UNIQUE INDEX "validation_reference_assignment_reference_evidence_id_targe_key" ON "validation_reference_assignment"("reference_evidence_id", "target_type", "target_id", "purpose");

-- CreateIndex
CREATE INDEX "validation_comparison_tenant_id_target_type_target_id_idx" ON "validation_comparison"("tenant_id", "target_type", "target_id");

-- CreateIndex
CREATE UNIQUE INDEX "validation_comparability_assessment_comparison_id_key" ON "validation_comparability_assessment"("comparison_id");

-- CreateIndex
CREATE UNIQUE INDEX "validation_independence_assessment_comparison_id_key" ON "validation_independence_assessment"("comparison_id");

-- CreateIndex
CREATE UNIQUE INDEX "validation_blindness_assessment_comparison_id_key" ON "validation_blindness_assessment"("comparison_id");

-- CreateIndex
CREATE UNIQUE INDEX "validation_record_comparison_id_key" ON "validation_record"("comparison_id");

-- CreateIndex
CREATE INDEX "validation_dimension_result_record_id_dimension_idx" ON "validation_dimension_result"("record_id", "dimension");

-- CreateIndex
CREATE UNIQUE INDEX "candidate_operational_experience_validation_record_id_key" ON "candidate_operational_experience"("validation_record_id");

-- CreateIndex
CREATE INDEX "candidate_operational_experience_tenant_id_status_proposed__idx" ON "candidate_operational_experience"("tenant_id", "status", "proposed_at");

-- CreateIndex
CREATE INDEX "quarantine_case_tenant_id_status_opened_at_idx" ON "quarantine_case"("tenant_id", "status", "opened_at");

-- CreateIndex
CREATE INDEX "quarantine_case_zone_id_reference_time_idx" ON "quarantine_case"("zone_id", "reference_time");

-- CreateIndex
CREATE UNIQUE INDEX "quarantine_case_tenant_id_deduplication_key_key" ON "quarantine_case"("tenant_id", "deduplication_key");

-- CreateIndex
CREATE INDEX "quarantine_trigger_trigger_type_triggered_at_idx" ON "quarantine_trigger"("trigger_type", "triggered_at");

-- CreateIndex
CREATE UNIQUE INDEX "quarantine_trigger_case_id_trigger_type_source_type_source__key" ON "quarantine_trigger"("case_id", "trigger_type", "source_type", "source_id");

-- CreateIndex
CREATE UNIQUE INDEX "quarantine_case_snapshot_case_id_key" ON "quarantine_case_snapshot"("case_id");

-- CreateIndex
CREATE INDEX "quarantine_assignment_assigned_user_id_active_idx" ON "quarantine_assignment"("assigned_user_id", "active");

-- CreateIndex
CREATE UNIQUE INDEX "quarantine_attachment_case_id_artifact_id_purpose_key" ON "quarantine_attachment"("case_id", "artifact_id", "purpose");

-- CreateIndex
CREATE INDEX "quarantine_status_transition_case_id_transitioned_at_idx" ON "quarantine_status_transition"("case_id", "transitioned_at");

-- CreateIndex
CREATE UNIQUE INDEX "persistent_conflict_tracker_tenant_id_zone_id_source_pair_k_key" ON "persistent_conflict_tracker"("tenant_id", "zone_id", "source_pair_key");

-- CreateIndex
CREATE INDEX "reward_policy_tenant_id_status_effective_from_idx" ON "reward_policy"("tenant_id", "status", "effective_from");

-- CreateIndex
CREATE UNIQUE INDEX "reward_policy_tenant_id_code_version_key" ON "reward_policy"("tenant_id", "code", "version");

-- CreateIndex
CREATE UNIQUE INDEX "reward_opportunity_deduplication_key_key" ON "reward_opportunity"("deduplication_key");

-- CreateIndex
CREATE INDEX "reward_opportunity_tenant_id_zone_id_status_expires_at_idx" ON "reward_opportunity"("tenant_id", "zone_id", "status", "expires_at");

-- CreateIndex
CREATE INDEX "reward_eligibility_assessment_tenant_id_contributor_user_id_idx" ON "reward_eligibility_assessment"("tenant_id", "contributor_user_id", "lifecycle", "assessed_at");

-- CreateIndex
CREATE UNIQUE INDEX "reward_eligibility_assessment_observation_id_policy_id_key" ON "reward_eligibility_assessment"("observation_id", "policy_id");

-- CreateIndex
CREATE UNIQUE INDEX "reward_record_assessment_id_key" ON "reward_record"("assessment_id");

-- CreateIndex
CREATE INDEX "reward_record_tenant_id_contributor_user_id_lifecycle_creat_idx" ON "reward_record"("tenant_id", "contributor_user_id", "lifecycle", "created_at");

-- CreateIndex
CREATE INDEX "reward_ledger_entry_tenant_id_contributor_user_id_recorded__idx" ON "reward_ledger_entry"("tenant_id", "contributor_user_id", "recorded_at");

-- CreateIndex
CREATE UNIQUE INDEX "reward_reversal_reward_id_key" ON "reward_reversal"("reward_id");

-- CreateIndex
CREATE INDEX "reward_cooldown_expires_at_idx" ON "reward_cooldown"("expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "reward_cooldown_tenant_id_contributor_user_id_zone_id_proce_key" ON "reward_cooldown"("tenant_id", "contributor_user_id", "zone_id", "processing_window_id", "contribution_class");

-- CreateIndex
CREATE UNIQUE INDEX "contributor_badge_code_key" ON "contributor_badge"("code");

-- CreateIndex
CREATE INDEX "contributor_badge_award_tenant_id_contributor_user_id_award_idx" ON "contributor_badge_award"("tenant_id", "contributor_user_id", "awarded_at");

-- CreateIndex
CREATE UNIQUE INDEX "contributor_badge_award_badge_id_contributor_user_id_key" ON "contributor_badge_award"("badge_id", "contributor_user_id");

-- CreateIndex
CREATE UNIQUE INDEX "community_impact_record_tenant_id_contributor_user_id_key" ON "community_impact_record"("tenant_id", "contributor_user_id");

-- CreateIndex
CREATE INDEX "reward_technical_failure_source_event_id_idx" ON "reward_technical_failure"("source_event_id");

-- CreateIndex
CREATE UNIQUE INDEX "learning_method_version_code_version_key" ON "learning_method_version"("code", "version");

-- CreateIndex
CREATE INDEX "learning_question_tenant_id_question_type_lifecycle_idx" ON "learning_question"("tenant_id", "question_type", "lifecycle");

-- CreateIndex
CREATE UNIQUE INDEX "learning_episode_lock_key_key" ON "learning_episode"("lock_key");

-- CreateIndex
CREATE INDEX "learning_episode_tenant_id_status_created_at_idx" ON "learning_episode"("tenant_id", "status", "created_at");

-- CreateIndex
CREATE INDEX "learning_eligibility_assessment_tenant_id_outcome_assessed__idx" ON "learning_eligibility_assessment"("tenant_id", "outcome", "assessed_at");

-- CreateIndex
CREATE UNIQUE INDEX "learning_eligibility_assessment_candidate_experience_id_que_key" ON "learning_eligibility_assessment"("candidate_experience_id", "question_id");

-- CreateIndex
CREATE UNIQUE INDEX "learning_eligibility_criterion_assessment_id_criterion_code_key" ON "learning_eligibility_criterion"("assessment_id", "criterion_code");

-- CreateIndex
CREATE UNIQUE INDEX "eligible_operational_experience_assessment_id_key" ON "eligible_operational_experience"("assessment_id");

-- CreateIndex
CREATE INDEX "eligible_operational_experience_tenant_id_eligible_at_idx" ON "eligible_operational_experience"("tenant_id", "eligible_at");

-- CreateIndex
CREATE UNIQUE INDEX "learning_experience_membership_episode_id_candidate_experie_key" ON "learning_experience_membership"("episode_id", "candidate_experience_id");

-- CreateIndex
CREATE INDEX "learning_analysis_episode_id_analysis_type_idx" ON "learning_analysis"("episode_id", "analysis_type");

-- CreateIndex
CREATE UNIQUE INDEX "learning_outcome_episode_id_key" ON "learning_outcome"("episode_id");

-- CreateIndex
CREATE UNIQUE INDEX "learning_no_update_record_episode_id_key" ON "learning_no_update_record"("episode_id");

-- CreateIndex
CREATE INDEX "learning_technical_failure_episode_id_occurred_at_idx" ON "learning_technical_failure"("episode_id", "occurred_at");

-- CreateIndex
CREATE INDEX "learning_approval_request_status_requested_at_idx" ON "learning_approval_request"("status", "requested_at");

-- CreateIndex
CREATE UNIQUE INDEX "learning_execution_step_episode_id_sequence_key" ON "learning_execution_step"("episode_id", "sequence");

-- CreateIndex
CREATE INDEX "knowledge_item_tenant_id_category_idx" ON "knowledge_item"("tenant_id", "category");

-- CreateIndex
CREATE UNIQUE INDEX "knowledge_item_tenant_id_category_subject_type_subject_iden_key" ON "knowledge_item"("tenant_id", "category", "subject_type", "subject_identity");

-- CreateIndex
CREATE INDEX "knowledge_version_tenant_id_lifecycle_actual_effective_time_idx" ON "knowledge_version"("tenant_id", "lifecycle", "actual_effective_time");

-- CreateIndex
CREATE UNIQUE INDEX "knowledge_version_item_id_version_number_key" ON "knowledge_version"("item_id", "version_number");

-- CreateIndex
CREATE INDEX "knowledge_scope_version_id_idx" ON "knowledge_scope"("version_id");

-- CreateIndex
CREATE INDEX "knowledge_applicability_version_id_idx" ON "knowledge_applicability"("version_id");

-- CreateIndex
CREATE INDEX "knowledge_approval_version_id_status_idx" ON "knowledge_approval"("version_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "knowledge_supersession_prior_version_id_successor_version_i_key" ON "knowledge_supersession"("prior_version_id", "successor_version_id");

-- CreateIndex
CREATE INDEX "knowledge_usage_tenant_id_process_execution_type_process_ex_idx" ON "knowledge_usage"("tenant_id", "process_execution_type", "process_execution_id");

-- CreateIndex
CREATE INDEX "trust_projection_tenant_id_producer_id_reference_time_idx" ON "trust_projection"("tenant_id", "producer_id", "reference_time");

-- CreateIndex
CREATE INDEX "snapshot_tenant_id_zone_id_reference_time_idx" ON "snapshot"("tenant_id", "zone_id", "reference_time");

-- CreateIndex
CREATE UNIQUE INDEX "snapshot_tenant_id_source_identity_hash_key" ON "snapshot"("tenant_id", "source_identity_hash");

-- CreateIndex
CREATE UNIQUE INDEX "snapshot_source_snapshot_id_source_type_source_id_key" ON "snapshot_source"("snapshot_id", "source_type", "source_id");

-- CreateIndex
CREATE UNIQUE INDEX "snapshot_artifact_reference_snapshot_id_artifact_id_role_key" ON "snapshot_artifact_reference"("snapshot_id", "artifact_id", "role");

-- CreateIndex
CREATE INDEX "snapshot_label_snapshot_id_origin_idx" ON "snapshot_label"("snapshot_id", "origin");

-- CreateIndex
CREATE INDEX "snapshot_eligibility_assessment_snapshot_id_assessed_at_idx" ON "snapshot_eligibility_assessment"("snapshot_id", "assessed_at");

-- CreateIndex
CREATE UNIQUE INDEX "dataset_tenant_id_code_key" ON "dataset"("tenant_id", "code");

-- CreateIndex
CREATE UNIQUE INDEX "dataset_version_dataset_id_version_number_key" ON "dataset_version"("dataset_id", "version_number");

-- CreateIndex
CREATE UNIQUE INDEX "dataset_sample_version_id_stable_sample_key_key" ON "dataset_sample"("version_id", "stable_sample_key");

-- CreateIndex
CREATE UNIQUE INDEX "dataset_sample_membership_version_id_snapshot_id_key" ON "dataset_sample_membership"("version_id", "snapshot_id");

-- CreateIndex
CREATE INDEX "dataset_label_version_id_origin_idx" ON "dataset_label"("version_id", "origin");

-- CreateIndex
CREATE UNIQUE INDEX "dataset_split_sample_id_key" ON "dataset_split"("sample_id");

-- CreateIndex
CREATE INDEX "dataset_split_version_id_split_idx" ON "dataset_split"("version_id", "split");

-- CreateIndex
CREATE UNIQUE INDEX "dataset_duplicate_group_version_id_group_key_key" ON "dataset_duplicate_group"("version_id", "group_key");

-- CreateIndex
CREATE UNIQUE INDEX "dataset_transformation_pipeline_version_id_name_pipeline_ve_key" ON "dataset_transformation_pipeline"("version_id", "name", "pipeline_version");

-- CreateIndex
CREATE INDEX "model_development_run_tenant_id_status_idx" ON "model_development_run"("tenant_id", "status");

-- CreateIndex
CREATE INDEX "model_evaluation_run_model_version_id_completed_at_idx" ON "model_evaluation_run"("model_version_id", "completed_at");

-- CreateIndex
CREATE INDEX "model_evaluation_metric_evaluation_run_id_metric_name_idx" ON "model_evaluation_metric"("evaluation_run_id", "metric_name");

-- CreateIndex
CREATE UNIQUE INDEX "model_artifact_model_version_id_artifact_type_content_hash_key" ON "model_artifact"("model_version_id", "artifact_type", "content_hash");

-- CreateIndex
CREATE UNIQUE INDEX "model_deployment_version_deployment_id_version_number_key" ON "model_deployment_version"("deployment_id", "version_number");

-- CreateIndex
CREATE INDEX "model_deployment_health_deployment_id_assessed_at_idx" ON "model_deployment_health"("deployment_id", "assessed_at");

-- CreateIndex
CREATE UNIQUE INDEX "model_observation_link_observation_id_key" ON "model_observation_link"("observation_id");

-- CreateIndex
CREATE INDEX "model_observation_link_deployment_id_represented_time_idx" ON "model_observation_link"("deployment_id", "represented_time");

-- CreateIndex
CREATE INDEX "model_drift_assessment_deployment_id_assessed_at_idx" ON "model_drift_assessment"("deployment_id", "assessed_at");

-- CreateIndex
CREATE UNIQUE INDEX "model_comparison_active_observation_id_shadow_observation_i_key" ON "model_comparison"("active_observation_id", "shadow_observation_id");

-- CreateIndex
CREATE UNIQUE INDEX "audit_event_payload_audit_event_id_key" ON "audit_event_payload"("audit_event_id");

-- CreateIndex
CREATE UNIQUE INDEX "audit_actor_snapshot_audit_event_id_key" ON "audit_actor_snapshot"("audit_event_id");

-- CreateIndex
CREATE INDEX "audit_resource_reference_resource_type_resource_id_idx" ON "audit_resource_reference"("resource_type", "resource_id");

-- CreateIndex
CREATE UNIQUE INDEX "audit_integrity_link_audit_event_id_key" ON "audit_integrity_link"("audit_event_id");

-- CreateIndex
CREATE INDEX "audit_integrity_link_tenant_id_segment_key_sequence_number_idx" ON "audit_integrity_link"("tenant_id", "segment_key", "sequence_number");

-- CreateIndex
CREATE UNIQUE INDEX "audit_integrity_link_tenant_id_segment_key_sequence_number_key" ON "audit_integrity_link"("tenant_id", "segment_key", "sequence_number");

-- CreateIndex
CREATE INDEX "audit_access_record_tenant_id_accessed_at_idx" ON "audit_access_record"("tenant_id", "accessed_at");

-- CreateIndex
CREATE INDEX "trace_node_tenant_id_node_type_idx" ON "trace_node"("tenant_id", "node_type");

-- CreateIndex
CREATE UNIQUE INDEX "trace_node_tenant_id_node_type_resource_id_key" ON "trace_node"("tenant_id", "node_type", "resource_id");

-- CreateIndex
CREATE INDEX "trace_edge_from_node_id_idx" ON "trace_edge"("from_node_id");

-- CreateIndex
CREATE INDEX "trace_edge_to_node_id_idx" ON "trace_edge"("to_node_id");

-- CreateIndex
CREATE UNIQUE INDEX "trace_edge_tenant_id_from_node_id_to_node_id_edge_type_key" ON "trace_edge"("tenant_id", "from_node_id", "to_node_id", "edge_type");

-- CreateIndex
CREATE UNIQUE INDEX "trace_graph_projection_tenant_id_root_type_root_id_key" ON "trace_graph_projection"("tenant_id", "root_type", "root_id");

-- CreateIndex
CREATE UNIQUE INDEX "trace_projection_checkpoint_tenant_id_projector_key" ON "trace_projection_checkpoint"("tenant_id", "projector");

-- CreateIndex
CREATE INDEX "replay_run_tenant_id_created_at_idx" ON "replay_run"("tenant_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "replay_run_tenant_id_idempotency_key_key" ON "replay_run"("tenant_id", "idempotency_key");

-- CreateIndex
CREATE UNIQUE INDEX "replay_request_replay_run_id_key" ON "replay_request"("replay_run_id");

-- CreateIndex
CREATE UNIQUE INDEX "replay_basis_replay_run_id_key" ON "replay_basis"("replay_run_id");

-- CreateIndex
CREATE UNIQUE INDEX "replay_basis_item_replay_basis_id_item_type_item_id_key" ON "replay_basis_item"("replay_basis_id", "item_type", "item_id");

-- CreateIndex
CREATE UNIQUE INDEX "replay_execution_step_replay_run_id_ordinal_key" ON "replay_execution_step"("replay_run_id", "ordinal");

-- CreateIndex
CREATE UNIQUE INDEX "replay_result_replay_run_id_key" ON "replay_result"("replay_run_id");

-- CreateIndex
CREATE UNIQUE INDEX "replay_outcome_replay_run_id_key" ON "replay_outcome"("replay_run_id");

-- CreateIndex
CREATE UNIQUE INDEX "replay_comparison_replay_run_id_key" ON "replay_comparison"("replay_run_id");

-- CreateIndex
CREATE INDEX "replay_difference_replay_run_id_idx" ON "replay_difference"("replay_run_id");

-- CreateIndex
CREATE INDEX "analytics_query_definition_tenant_id_created_at_idx" ON "analytics_query_definition"("tenant_id", "created_at");

-- CreateIndex
CREATE INDEX "analytics_execution_tenant_id_status_created_at_idx" ON "analytics_execution"("tenant_id", "status", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "analytics_execution_tenant_id_idempotency_key_key" ON "analytics_execution"("tenant_id", "idempotency_key");

-- CreateIndex
CREATE UNIQUE INDEX "analytics_metric_definition_code_key" ON "analytics_metric_definition"("code");

-- CreateIndex
CREATE INDEX "analytics_metric_value_result_id_idx" ON "analytics_metric_value"("result_id");

-- CreateIndex
CREATE UNIQUE INDEX "analytics_dimension_code_key" ON "analytics_dimension"("code");

-- CreateIndex
CREATE INDEX "analytics_snapshot_tenant_id_as_of_idx" ON "analytics_snapshot"("tenant_id", "as_of");

-- CreateIndex
CREATE INDEX "research_cohort_tenant_id_created_at_idx" ON "research_cohort"("tenant_id", "created_at");

-- CreateIndex
CREATE INDEX "research_export_tenant_id_created_at_idx" ON "research_export"("tenant_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "conformance_rule_code_key" ON "conformance_rule"("code");

-- CreateIndex
CREATE UNIQUE INDEX "conformance_rule_version_rule_id_version_key" ON "conformance_rule_version"("rule_id", "version");

-- CreateIndex
CREATE INDEX "conformance_run_tenant_id_created_at_idx" ON "conformance_run"("tenant_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "conformance_run_tenant_id_idempotency_key_key" ON "conformance_run"("tenant_id", "idempotency_key");

-- CreateIndex
CREATE INDEX "conformance_result_run_id_outcome_idx" ON "conformance_result"("run_id", "outcome");

-- CreateIndex
CREATE UNIQUE INDEX "golden_scenario_code_key" ON "golden_scenario"("code");

-- CreateIndex
CREATE UNIQUE INDEX "golden_scenario_version_scenario_id_version_key" ON "golden_scenario_version"("scenario_id", "version");

-- CreateIndex
CREATE UNIQUE INDEX "golden_scenario_run_tenant_id_idempotency_key_key" ON "golden_scenario_run"("tenant_id", "idempotency_key");

-- CreateIndex
CREATE UNIQUE INDEX "golden_scenario_step_result_run_id_ordinal_key" ON "golden_scenario_step_result"("run_id", "ordinal");

-- CreateIndex
CREATE INDEX "release_gate_assessment_tenant_id_assessed_at_idx" ON "release_gate_assessment"("tenant_id", "assessed_at");

-- CreateIndex
CREATE INDEX "research_technical_failure_tenant_id_occurred_at_idx" ON "research_technical_failure"("tenant_id", "occurred_at");

-- CreateIndex
CREATE UNIQUE INDEX "data_classification_registry_code_key" ON "data_classification_registry"("code");

-- CreateIndex
CREATE UNIQUE INDEX "privacy_notice_version_version_key" ON "privacy_notice_version"("version");

-- CreateIndex
CREATE INDEX "data_subject_request_tenant_id_submitted_at_idx" ON "data_subject_request"("tenant_id", "submitted_at");

-- CreateIndex
CREATE UNIQUE INDEX "retention_policy_tenant_id_code_version_key" ON "retention_policy"("tenant_id", "code", "version");

-- CreateIndex
CREATE UNIQUE INDEX "retention_run_tenant_id_idempotency_key_key" ON "retention_run"("tenant_id", "idempotency_key");

-- CreateIndex
CREATE INDEX "backup_record_tenant_id_created_at_idx" ON "backup_record"("tenant_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "release_baseline_tenant_id_semantic_version_environment_key" ON "release_baseline"("tenant_id", "semantic_version", "environment");

-- CreateIndex
CREATE UNIQUE INDEX "_DatasetDuplicateGroupToDatasetSample_AB_unique" ON "_DatasetDuplicateGroupToDatasetSample"("A", "B");

-- CreateIndex
CREATE INDEX "_DatasetDuplicateGroupToDatasetSample_B_index" ON "_DatasetDuplicateGroupToDatasetSample"("B");

-- AddForeignKey
ALTER TABLE "user" ADD CONSTRAINT "user_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_role" ADD CONSTRAINT "user_role_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_role" ADD CONSTRAINT "user_role_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "role"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permission" ADD CONSTRAINT "role_permission_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "role"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permission" ADD CONSTRAINT "role_permission_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facility" ADD CONSTRAINT "facility_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "parking_zone" ADD CONSTRAINT "parking_zone_facility_id_fkey" FOREIGN KEY ("facility_id") REFERENCES "facility"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "zone_version" ADD CONSTRAINT "zone_version_zone_id_fkey" FOREIGN KEY ("zone_id") REFERENCES "parking_zone"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "zone_capacity_version" ADD CONSTRAINT "zone_capacity_version_zone_id_fkey" FOREIGN KEY ("zone_id") REFERENCES "parking_zone"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "zone_capacity_version" ADD CONSTRAINT "zone_capacity_version_zone_version_id_fkey" FOREIGN KEY ("zone_version_id") REFERENCES "zone_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "operational_mode_record" ADD CONSTRAINT "operational_mode_record_zone_id_fkey" FOREIGN KEY ("zone_id") REFERENCES "parking_zone"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "producer_registration" ADD CONSTRAINT "producer_registration_producer_id_fkey" FOREIGN KEY ("producer_id") REFERENCES "producer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "producer_credential_reference" ADD CONSTRAINT "producer_credential_reference_producer_id_fkey" FOREIGN KEY ("producer_id") REFERENCES "producer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "producer_scope" ADD CONSTRAINT "producer_scope_producer_id_fkey" FOREIGN KEY ("producer_id") REFERENCES "producer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "artifact" ADD CONSTRAINT "artifact_producer_id_fkey" FOREIGN KEY ("producer_id") REFERENCES "producer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "artifact" ADD CONSTRAINT "artifact_camera_id_fkey" FOREIGN KEY ("camera_id") REFERENCES "camera"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "artifact_version" ADD CONSTRAINT "artifact_version_artifact_id_fkey" FOREIGN KEY ("artifact_id") REFERENCES "artifact"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "artifact_storage_reference" ADD CONSTRAINT "artifact_storage_reference_artifact_version_id_fkey" FOREIGN KEY ("artifact_version_id") REFERENCES "artifact_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "observation" ADD CONSTRAINT "observation_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "observation" ADD CONSTRAINT "observation_producer_id_fkey" FOREIGN KEY ("producer_id") REFERENCES "producer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "observation" ADD CONSTRAINT "observation_producer_registration_id_fkey" FOREIGN KEY ("producer_registration_id") REFERENCES "producer_registration"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "observation_claim" ADD CONSTRAINT "observation_claim_observation_id_fkey" FOREIGN KEY ("observation_id") REFERENCES "observation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "observation_claim" ADD CONSTRAINT "observation_claim_target_assertion_id_fkey" FOREIGN KEY ("target_assertion_id") REFERENCES "observation_target_assertion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "observation_correction_relation" ADD CONSTRAINT "observation_correction_relation_original_observation_id_fkey" FOREIGN KEY ("original_observation_id") REFERENCES "observation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "observation_correction_relation" ADD CONSTRAINT "observation_correction_relation_correction_observation_id_fkey" FOREIGN KEY ("correction_observation_id") REFERENCES "observation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "observation_withdrawal" ADD CONSTRAINT "observation_withdrawal_observation_id_fkey" FOREIGN KEY ("observation_id") REFERENCES "observation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "observation_withdrawal" ADD CONSTRAINT "observation_withdrawal_actor_user_id_fkey" FOREIGN KEY ("actor_user_id") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "observation_exposure" ADD CONSTRAINT "observation_exposure_observation_id_fkey" FOREIGN KEY ("observation_id") REFERENCES "observation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "observation_target_assertion" ADD CONSTRAINT "observation_target_assertion_observation_id_fkey" FOREIGN KEY ("observation_id") REFERENCES "observation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "observation_target_assertion" ADD CONSTRAINT "observation_target_assertion_facility_id_fkey" FOREIGN KEY ("facility_id") REFERENCES "facility"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "observation_target_assertion" ADD CONSTRAINT "observation_target_assertion_zone_id_fkey" FOREIGN KEY ("zone_id") REFERENCES "parking_zone"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "observation_submission" ADD CONSTRAINT "observation_submission_observation_id_fkey" FOREIGN KEY ("observation_id") REFERENCES "observation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "observation_submission" ADD CONSTRAINT "observation_submission_actor_user_id_fkey" FOREIGN KEY ("actor_user_id") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "observation_artifact_reference" ADD CONSTRAINT "observation_artifact_reference_observation_id_fkey" FOREIGN KEY ("observation_id") REFERENCES "observation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "observation_artifact_reference" ADD CONSTRAINT "observation_artifact_reference_artifact_id_fkey" FOREIGN KEY ("artifact_id") REFERENCES "artifact"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contributor_geofence_assessment" ADD CONSTRAINT "contributor_geofence_assessment_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contributor_geofence_assessment" ADD CONSTRAINT "contributor_geofence_assessment_actor_user_id_fkey" FOREIGN KEY ("actor_user_id") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contributor_geofence_assessment" ADD CONSTRAINT "contributor_geofence_assessment_facility_id_fkey" FOREIGN KEY ("facility_id") REFERENCES "facility"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contributor_geofence_assessment" ADD CONSTRAINT "contributor_geofence_assessment_zone_id_fkey" FOREIGN KEY ("zone_id") REFERENCES "parking_zone"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contributor_geofence_assessment" ADD CONSTRAINT "contributor_geofence_assessment_observation_id_fkey" FOREIGN KEY ("observation_id") REFERENCES "observation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contributor_safety_assessment" ADD CONSTRAINT "contributor_safety_assessment_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contributor_safety_assessment" ADD CONSTRAINT "contributor_safety_assessment_actor_user_id_fkey" FOREIGN KEY ("actor_user_id") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contributor_safety_assessment" ADD CONSTRAINT "contributor_safety_assessment_observation_id_fkey" FOREIGN KEY ("observation_id") REFERENCES "observation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qualification_episode" ADD CONSTRAINT "qualification_episode_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qualification_episode" ADD CONSTRAINT "qualification_episode_observation_id_fkey" FOREIGN KEY ("observation_id") REFERENCES "observation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qualification_episode" ADD CONSTRAINT "qualification_episode_configuration_bundle_id_fkey" FOREIGN KEY ("configuration_bundle_id") REFERENCES "configuration_bundle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qualification_record" ADD CONSTRAINT "qualification_record_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "qualification_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qualification_record" ADD CONSTRAINT "qualification_record_observation_id_fkey" FOREIGN KEY ("observation_id") REFERENCES "observation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qualification_record" ADD CONSTRAINT "qualification_record_claim_id_fkey" FOREIGN KEY ("claim_id") REFERENCES "observation_claim"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qualification_record" ADD CONSTRAINT "qualification_record_configuration_bundle_id_fkey" FOREIGN KEY ("configuration_bundle_id") REFERENCES "configuration_bundle"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qualification_limitation" ADD CONSTRAINT "qualification_limitation_qualification_record_id_fkey" FOREIGN KEY ("qualification_record_id") REFERENCES "qualification_record"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qualification_rule_execution" ADD CONSTRAINT "qualification_rule_execution_qualification_record_id_fkey" FOREIGN KEY ("qualification_record_id") REFERENCES "qualification_record"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qualification_technical_failure" ADD CONSTRAINT "qualification_technical_failure_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "qualification_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evidence" ADD CONSTRAINT "evidence_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evidence" ADD CONSTRAINT "evidence_observation_id_fkey" FOREIGN KEY ("observation_id") REFERENCES "observation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evidence" ADD CONSTRAINT "evidence_claim_id_fkey" FOREIGN KEY ("claim_id") REFERENCES "observation_claim"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evidence" ADD CONSTRAINT "evidence_qualification_record_id_fkey" FOREIGN KEY ("qualification_record_id") REFERENCES "qualification_record"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evidence" ADD CONSTRAINT "evidence_zone_version_id_fkey" FOREIGN KEY ("zone_version_id") REFERENCES "zone_version"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evidence" ADD CONSTRAINT "evidence_producer_id_fkey" FOREIGN KEY ("producer_id") REFERENCES "producer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evidence_artifact_reference" ADD CONSTRAINT "evidence_artifact_reference_evidence_id_fkey" FOREIGN KEY ("evidence_id") REFERENCES "evidence"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evidence_artifact_reference" ADD CONSTRAINT "evidence_artifact_reference_artifact_id_fkey" FOREIGN KEY ("artifact_id") REFERENCES "artifact"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evidence_supersession_relation" ADD CONSTRAINT "evidence_supersession_relation_superseding_evidence_id_fkey" FOREIGN KEY ("superseding_evidence_id") REFERENCES "evidence"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evidence_supersession_relation" ADD CONSTRAINT "evidence_supersession_relation_superseded_evidence_id_fkey" FOREIGN KEY ("superseded_evidence_id") REFERENCES "evidence"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evidence_redaction" ADD CONSTRAINT "evidence_redaction_evidence_id_fkey" FOREIGN KEY ("evidence_id") REFERENCES "evidence"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluation_context" ADD CONSTRAINT "evaluation_context_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluation_context" ADD CONSTRAINT "evaluation_context_zone_version_id_fkey" FOREIGN KEY ("zone_version_id") REFERENCES "zone_version"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluation_context" ADD CONSTRAINT "evaluation_context_configuration_bundle_id_fkey" FOREIGN KEY ("configuration_bundle_id") REFERENCES "configuration_bundle"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluation_result" ADD CONSTRAINT "evaluation_result_context_id_fkey" FOREIGN KEY ("context_id") REFERENCES "evaluation_context"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluation_result" ADD CONSTRAINT "evaluation_result_evidence_id_fkey" FOREIGN KEY ("evidence_id") REFERENCES "evidence"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluation_factor" ADD CONSTRAINT "evaluation_factor_result_id_fkey" FOREIGN KEY ("result_id") REFERENCES "evaluation_result"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluation_limitation" ADD CONSTRAINT "evaluation_limitation_result_id_fkey" FOREIGN KEY ("result_id") REFERENCES "evaluation_result"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freshness_assessment" ADD CONSTRAINT "freshness_assessment_result_id_fkey" FOREIGN KEY ("result_id") REFERENCES "evaluation_result"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contextual_reliability_assessment" ADD CONSTRAINT "contextual_reliability_assessment_result_id_fkey" FOREIGN KEY ("result_id") REFERENCES "evaluation_result"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "potential_influence_assessment" ADD CONSTRAINT "potential_influence_assessment_result_id_fkey" FOREIGN KEY ("result_id") REFERENCES "evaluation_result"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluation_technical_failure" ADD CONSTRAINT "evaluation_technical_failure_context_id_fkey" FOREIGN KEY ("context_id") REFERENCES "evaluation_context"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "knowledge_usage_reference" ADD CONSTRAINT "knowledge_usage_reference_result_id_fkey" FOREIGN KEY ("result_id") REFERENCES "evaluation_result"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conflict_assessment" ADD CONSTRAINT "conflict_assessment_relation_id_fkey" FOREIGN KEY ("relation_id") REFERENCES "conflict_relation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dependency_assessment" ADD CONSTRAINT "dependency_assessment_relation_id_fkey" FOREIGN KEY ("relation_id") REFERENCES "dependency_relation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "configuration_version" ADD CONSTRAINT "configuration_version_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "configuration_item"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "configuration_approval" ADD CONSTRAINT "configuration_approval_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "configuration_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "configuration_activation" ADD CONSTRAINT "configuration_activation_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "configuration_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "configuration_bundle_entry" ADD CONSTRAINT "configuration_bundle_entry_bundle_id_fkey" FOREIGN KEY ("bundle_id") REFERENCES "configuration_bundle"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "configuration_bundle_entry" ADD CONSTRAINT "configuration_bundle_entry_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "configuration_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outbox_delivery_attempt" ADD CONSTRAINT "outbox_delivery_attempt_outbox_event_id_fkey" FOREIGN KEY ("outbox_event_id") REFERENCES "outbox_event"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reasoning_episode" ADD CONSTRAINT "reasoning_episode_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reasoning_episode" ADD CONSTRAINT "reasoning_episode_configuration_bundle_id_fkey" FOREIGN KEY ("configuration_bundle_id") REFERENCES "configuration_bundle"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reasoning_episode" ADD CONSTRAINT "reasoning_episode_evaluation_context_id_fkey" FOREIGN KEY ("evaluation_context_id") REFERENCES "evaluation_context"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reasoning_basis_snapshot" ADD CONSTRAINT "reasoning_basis_snapshot_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "reasoning_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "current_evidence_membership" ADD CONSTRAINT "current_evidence_membership_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "reasoning_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "current_evidence_membership" ADD CONSTRAINT "current_evidence_membership_evidence_id_fkey" FOREIGN KEY ("evidence_id") REFERENCES "evidence"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "current_evidence_membership" ADD CONSTRAINT "current_evidence_membership_evaluation_result_id_fkey" FOREIGN KEY ("evaluation_result_id") REFERENCES "evaluation_result"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evidence_exclusion" ADD CONSTRAINT "evidence_exclusion_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "reasoning_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dependency_group" ADD CONSTRAINT "dependency_group_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "reasoning_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dependency_group_membership" ADD CONSTRAINT "dependency_group_membership_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "dependency_group"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dependency_group_membership" ADD CONSTRAINT "dependency_group_membership_evidence_id_fkey" FOREIGN KEY ("evidence_id") REFERENCES "evidence"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evidence_support_vector" ADD CONSTRAINT "evidence_support_vector_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "reasoning_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evidence_support_vector" ADD CONSTRAINT "evidence_support_vector_evidence_id_fkey" FOREIGN KEY ("evidence_id") REFERENCES "evidence"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "effective_contribution" ADD CONSTRAINT "effective_contribution_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "reasoning_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "effective_contribution" ADD CONSTRAINT "effective_contribution_evidence_id_fkey" FOREIGN KEY ("evidence_id") REFERENCES "evidence"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "effective_contribution" ADD CONSTRAINT "effective_contribution_evaluation_result_id_fkey" FOREIGN KEY ("evaluation_result_id") REFERENCES "evaluation_result"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "effective_contribution" ADD CONSTRAINT "effective_contribution_dependency_group_id_fkey" FOREIGN KEY ("dependency_group_id") REFERENCES "dependency_group"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_state_aggregate_support" ADD CONSTRAINT "candidate_state_aggregate_support_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "reasoning_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_state_normalized_support" ADD CONSTRAINT "candidate_state_normalized_support_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "reasoning_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reasoning_diagnostic" ADD CONSTRAINT "reasoning_diagnostic_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "reasoning_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sufficiency_result" ADD CONSTRAINT "sufficiency_result_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "reasoning_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sufficiency_criterion_result" ADD CONSTRAINT "sufficiency_criterion_result_result_id_fkey" FOREIGN KEY ("result_id") REFERENCES "sufficiency_result"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sufficiency_reason" ADD CONSTRAINT "sufficiency_reason_result_id_fkey" FOREIGN KEY ("result_id") REFERENCES "sufficiency_result"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "single_source_fallback_assessment" ADD CONSTRAINT "single_source_fallback_assessment_result_id_fkey" FOREIGN KEY ("result_id") REFERENCES "sufficiency_result"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sufficiency_technical_failure" ADD CONSTRAINT "sufficiency_technical_failure_result_id_fkey" FOREIGN KEY ("result_id") REFERENCES "sufficiency_result"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reasoning_official_outcome" ADD CONSTRAINT "reasoning_official_outcome_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "reasoning_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estimate" ADD CONSTRAINT "estimate_official_outcome_id_fkey" FOREIGN KEY ("official_outcome_id") REFERENCES "reasoning_official_outcome"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "safe_abstention" ADD CONSTRAINT "safe_abstention_official_outcome_id_fkey" FOREIGN KEY ("official_outcome_id") REFERENCES "reasoning_official_outcome"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reasoning_technical_failure" ADD CONSTRAINT "reasoning_technical_failure_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "reasoning_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "camera" ADD CONSTRAINT "camera_facility_id_fkey" FOREIGN KEY ("facility_id") REFERENCES "facility"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "camera" ADD CONSTRAINT "camera_producer_id_fkey" FOREIGN KEY ("producer_id") REFERENCES "producer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "camera" ADD CONSTRAINT "camera_active_version_id_fkey" FOREIGN KEY ("active_version_id") REFERENCES "camera_version"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "camera" ADD CONSTRAINT "camera_zoneVersionId_fkey" FOREIGN KEY ("zoneVersionId") REFERENCES "zone_version"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "camera_version" ADD CONSTRAINT "camera_version_camera_id_fkey" FOREIGN KEY ("camera_id") REFERENCES "camera"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "camera_zone_assignment" ADD CONSTRAINT "camera_zone_assignment_camera_id_fkey" FOREIGN KEY ("camera_id") REFERENCES "camera"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "camera_zone_assignment" ADD CONSTRAINT "camera_zone_assignment_camera_version_id_fkey" FOREIGN KEY ("camera_version_id") REFERENCES "camera_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "camera_zone_assignment" ADD CONSTRAINT "camera_zone_assignment_zone_id_fkey" FOREIGN KEY ("zone_id") REFERENCES "parking_zone"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "camera_field_of_view" ADD CONSTRAINT "camera_field_of_view_camera_version_id_fkey" FOREIGN KEY ("camera_version_id") REFERENCES "camera_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "camera_health_record" ADD CONSTRAINT "camera_health_record_camera_id_fkey" FOREIGN KEY ("camera_id") REFERENCES "camera"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "camera_credential_reference" ADD CONSTRAINT "camera_credential_reference_camera_id_fkey" FOREIGN KEY ("camera_id") REFERENCES "camera"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_version" ADD CONSTRAINT "model_version_family_id_fkey" FOREIGN KEY ("family_id") REFERENCES "model_family"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_output_contract" ADD CONSTRAINT "model_output_contract_model_version_id_fkey" FOREIGN KEY ("model_version_id") REFERENCES "model_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_approval" ADD CONSTRAINT "model_approval_model_version_id_fkey" FOREIGN KEY ("model_version_id") REFERENCES "model_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_deployment" ADD CONSTRAINT "model_deployment_model_version_id_fkey" FOREIGN KEY ("model_version_id") REFERENCES "model_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_deployment" ADD CONSTRAINT "model_deployment_producer_id_fkey" FOREIGN KEY ("producer_id") REFERENCES "producer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_deployment" ADD CONSTRAINT "model_deployment_camera_id_fkey" FOREIGN KEY ("camera_id") REFERENCES "camera"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_deployment" ADD CONSTRAINT "model_deployment_zoneVersionId_fkey" FOREIGN KEY ("zoneVersionId") REFERENCES "zone_version"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_deployment_scope" ADD CONSTRAINT "model_deployment_scope_deployment_id_fkey" FOREIGN KEY ("deployment_id") REFERENCES "model_deployment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_runtime_health" ADD CONSTRAINT "model_runtime_health_deployment_id_fkey" FOREIGN KEY ("deployment_id") REFERENCES "model_deployment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "human_task_assignment" ADD CONSTRAINT "human_task_assignment_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "human_task"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "human_task_instruction" ADD CONSTRAINT "human_task_instruction_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "human_task"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "human_task_target" ADD CONSTRAINT "human_task_target_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "human_task"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "human_task_exposure_policy" ADD CONSTRAINT "human_task_exposure_policy_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "human_task"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "human_task_response" ADD CONSTRAINT "human_task_response_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "human_task"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "human_task_attachment" ADD CONSTRAINT "human_task_attachment_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "human_task"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "human_task_status_transition" ADD CONSTRAINT "human_task_status_transition_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "human_task"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "human_task_technical_failure" ADD CONSTRAINT "human_task_technical_failure_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "human_task"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "validation_reference_assignment" ADD CONSTRAINT "validation_reference_assignment_reference_evidence_id_fkey" FOREIGN KEY ("reference_evidence_id") REFERENCES "evidence"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "validation_comparison" ADD CONSTRAINT "validation_comparison_assignment_id_fkey" FOREIGN KEY ("assignment_id") REFERENCES "validation_reference_assignment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "validation_comparison" ADD CONSTRAINT "validation_comparison_target_estimate_id_fkey" FOREIGN KEY ("target_estimate_id") REFERENCES "estimate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "validation_comparison" ADD CONSTRAINT "validation_comparison_target_safe_abstention_id_fkey" FOREIGN KEY ("target_safe_abstention_id") REFERENCES "safe_abstention"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "validation_comparison" ADD CONSTRAINT "validation_comparison_target_evidence_id_fkey" FOREIGN KEY ("target_evidence_id") REFERENCES "evidence"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "validation_comparison" ADD CONSTRAINT "validation_comparison_target_projection_id_fkey" FOREIGN KEY ("target_projection_id") REFERENCES "current_status_projection"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "validation_comparability_assessment" ADD CONSTRAINT "validation_comparability_assessment_comparison_id_fkey" FOREIGN KEY ("comparison_id") REFERENCES "validation_comparison"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "validation_independence_assessment" ADD CONSTRAINT "validation_independence_assessment_comparison_id_fkey" FOREIGN KEY ("comparison_id") REFERENCES "validation_comparison"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "validation_blindness_assessment" ADD CONSTRAINT "validation_blindness_assessment_comparison_id_fkey" FOREIGN KEY ("comparison_id") REFERENCES "validation_comparison"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "validation_record" ADD CONSTRAINT "validation_record_comparison_id_fkey" FOREIGN KEY ("comparison_id") REFERENCES "validation_comparison"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "validation_dimension_result" ADD CONSTRAINT "validation_dimension_result_record_id_fkey" FOREIGN KEY ("record_id") REFERENCES "validation_record"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "validation_technical_failure" ADD CONSTRAINT "validation_technical_failure_comparison_id_fkey" FOREIGN KEY ("comparison_id") REFERENCES "validation_comparison"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_operational_experience" ADD CONSTRAINT "candidate_operational_experience_validation_record_id_fkey" FOREIGN KEY ("validation_record_id") REFERENCES "validation_record"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quarantine_trigger" ADD CONSTRAINT "quarantine_trigger_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "quarantine_case"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quarantine_case_snapshot" ADD CONSTRAINT "quarantine_case_snapshot_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "quarantine_case"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quarantine_assignment" ADD CONSTRAINT "quarantine_assignment_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "quarantine_case"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quarantine_comment" ADD CONSTRAINT "quarantine_comment_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "quarantine_case"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quarantine_attachment" ADD CONSTRAINT "quarantine_attachment_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "quarantine_case"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quarantine_resolution" ADD CONSTRAINT "quarantine_resolution_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "quarantine_case"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quarantine_status_transition" ADD CONSTRAINT "quarantine_status_transition_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "quarantine_case"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quarantine_technical_failure" ADD CONSTRAINT "quarantine_technical_failure_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "quarantine_case"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_case" ADD CONSTRAINT "maintenance_case_quarantine_case_id_fkey" FOREIGN KEY ("quarantine_case_id") REFERENCES "quarantine_case"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_action" ADD CONSTRAINT "maintenance_action_maintenance_case_id_fkey" FOREIGN KEY ("maintenance_case_id") REFERENCES "maintenance_case"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_finding" ADD CONSTRAINT "maintenance_finding_maintenance_case_id_fkey" FOREIGN KEY ("maintenance_case_id") REFERENCES "maintenance_case"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reward_opportunity" ADD CONSTRAINT "reward_opportunity_policy_id_fkey" FOREIGN KEY ("policy_id") REFERENCES "reward_policy"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reward_eligibility_assessment" ADD CONSTRAINT "reward_eligibility_assessment_policy_id_fkey" FOREIGN KEY ("policy_id") REFERENCES "reward_policy"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reward_eligibility_assessment" ADD CONSTRAINT "reward_eligibility_assessment_opportunity_id_fkey" FOREIGN KEY ("opportunity_id") REFERENCES "reward_opportunity"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reward_record" ADD CONSTRAINT "reward_record_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "reward_eligibility_assessment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reward_record" ADD CONSTRAINT "reward_record_policy_id_fkey" FOREIGN KEY ("policy_id") REFERENCES "reward_policy"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reward_record" ADD CONSTRAINT "reward_record_opportunity_id_fkey" FOREIGN KEY ("opportunity_id") REFERENCES "reward_opportunity"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reward_ledger_entry" ADD CONSTRAINT "reward_ledger_entry_reward_id_fkey" FOREIGN KEY ("reward_id") REFERENCES "reward_record"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reward_ledger_entry" ADD CONSTRAINT "reward_ledger_entry_policy_id_fkey" FOREIGN KEY ("policy_id") REFERENCES "reward_policy"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reward_adjustment" ADD CONSTRAINT "reward_adjustment_reward_id_fkey" FOREIGN KEY ("reward_id") REFERENCES "reward_record"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reward_reversal" ADD CONSTRAINT "reward_reversal_reward_id_fkey" FOREIGN KEY ("reward_id") REFERENCES "reward_record"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contributor_badge_award" ADD CONSTRAINT "contributor_badge_award_badge_id_fkey" FOREIGN KEY ("badge_id") REFERENCES "contributor_badge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_episode" ADD CONSTRAINT "learning_episode_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "learning_question"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_eligibility_criterion" ADD CONSTRAINT "learning_eligibility_criterion_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "learning_eligibility_assessment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "eligible_operational_experience" ADD CONSTRAINT "eligible_operational_experience_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "learning_eligibility_assessment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_experience_membership" ADD CONSTRAINT "learning_experience_membership_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "learning_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_experience_membership" ADD CONSTRAINT "learning_experience_membership_eligible_experience_id_fkey" FOREIGN KEY ("eligible_experience_id") REFERENCES "eligible_operational_experience"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_analysis" ADD CONSTRAINT "learning_analysis_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "learning_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_outcome" ADD CONSTRAINT "learning_outcome_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "learning_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_no_update_record" ADD CONSTRAINT "learning_no_update_record_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "learning_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_technical_failure" ADD CONSTRAINT "learning_technical_failure_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "learning_episode"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_approval_request" ADD CONSTRAINT "learning_approval_request_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "learning_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_execution_step" ADD CONSTRAINT "learning_execution_step_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "learning_episode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "knowledge_version" ADD CONSTRAINT "knowledge_version_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "knowledge_item"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "knowledge_approval" ADD CONSTRAINT "knowledge_approval_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "knowledge_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "knowledge_activation" ADD CONSTRAINT "knowledge_activation_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "knowledge_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "knowledge_usage" ADD CONSTRAINT "knowledge_usage_knowledge_version_id_fkey" FOREIGN KEY ("knowledge_version_id") REFERENCES "knowledge_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trust_projection_component" ADD CONSTRAINT "trust_projection_component_projection_id_fkey" FOREIGN KEY ("projection_id") REFERENCES "trust_projection"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trust_projection_component" ADD CONSTRAINT "trust_projection_component_knowledge_version_id_fkey" FOREIGN KEY ("knowledge_version_id") REFERENCES "knowledge_version"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trust_projection_history" ADD CONSTRAINT "trust_projection_history_projection_id_fkey" FOREIGN KEY ("projection_id") REFERENCES "trust_projection"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "snapshot_source" ADD CONSTRAINT "snapshot_source_snapshot_id_fkey" FOREIGN KEY ("snapshot_id") REFERENCES "snapshot"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "snapshot_artifact_reference" ADD CONSTRAINT "snapshot_artifact_reference_snapshot_id_fkey" FOREIGN KEY ("snapshot_id") REFERENCES "snapshot"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "snapshot_label" ADD CONSTRAINT "snapshot_label_snapshot_id_fkey" FOREIGN KEY ("snapshot_id") REFERENCES "snapshot"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "snapshot_eligibility_assessment" ADD CONSTRAINT "snapshot_eligibility_assessment_snapshot_id_fkey" FOREIGN KEY ("snapshot_id") REFERENCES "snapshot"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "snapshot_quality_assessment" ADD CONSTRAINT "snapshot_quality_assessment_snapshot_id_fkey" FOREIGN KEY ("snapshot_id") REFERENCES "snapshot"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_version" ADD CONSTRAINT "dataset_version_dataset_id_fkey" FOREIGN KEY ("dataset_id") REFERENCES "dataset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_sample" ADD CONSTRAINT "dataset_sample_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "dataset_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_sample_membership" ADD CONSTRAINT "dataset_sample_membership_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "dataset_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_sample_membership" ADD CONSTRAINT "dataset_sample_membership_sample_id_fkey" FOREIGN KEY ("sample_id") REFERENCES "dataset_sample"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_sample_membership" ADD CONSTRAINT "dataset_sample_membership_snapshot_id_fkey" FOREIGN KEY ("snapshot_id") REFERENCES "snapshot"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_label" ADD CONSTRAINT "dataset_label_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "dataset_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_label" ADD CONSTRAINT "dataset_label_sample_id_fkey" FOREIGN KEY ("sample_id") REFERENCES "dataset_sample"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_annotation" ADD CONSTRAINT "dataset_annotation_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "dataset_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_annotation" ADD CONSTRAINT "dataset_annotation_sample_id_fkey" FOREIGN KEY ("sample_id") REFERENCES "dataset_sample"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_split" ADD CONSTRAINT "dataset_split_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "dataset_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_split" ADD CONSTRAINT "dataset_split_sample_id_fkey" FOREIGN KEY ("sample_id") REFERENCES "dataset_sample"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_duplicate_group" ADD CONSTRAINT "dataset_duplicate_group_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "dataset_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_transformation_pipeline" ADD CONSTRAINT "dataset_transformation_pipeline_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "dataset_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_transformation_execution" ADD CONSTRAINT "dataset_transformation_execution_pipeline_id_fkey" FOREIGN KEY ("pipeline_id") REFERENCES "dataset_transformation_pipeline"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_export" ADD CONSTRAINT "dataset_export_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "dataset_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_approval" ADD CONSTRAINT "dataset_approval_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "dataset_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_withdrawal" ADD CONSTRAINT "dataset_withdrawal_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "dataset_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "replay_request" ADD CONSTRAINT "replay_request_replay_run_id_fkey" FOREIGN KEY ("replay_run_id") REFERENCES "replay_run"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "replay_basis" ADD CONSTRAINT "replay_basis_replay_run_id_fkey" FOREIGN KEY ("replay_run_id") REFERENCES "replay_run"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "replay_basis_item" ADD CONSTRAINT "replay_basis_item_replay_basis_id_fkey" FOREIGN KEY ("replay_basis_id") REFERENCES "replay_basis"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "replay_method_reference" ADD CONSTRAINT "replay_method_reference_replay_run_id_fkey" FOREIGN KEY ("replay_run_id") REFERENCES "replay_run"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "replay_configuration_reference" ADD CONSTRAINT "replay_configuration_reference_replay_run_id_fkey" FOREIGN KEY ("replay_run_id") REFERENCES "replay_run"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "replay_knowledge_reference" ADD CONSTRAINT "replay_knowledge_reference_replay_run_id_fkey" FOREIGN KEY ("replay_run_id") REFERENCES "replay_run"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "replay_execution_step" ADD CONSTRAINT "replay_execution_step_replay_run_id_fkey" FOREIGN KEY ("replay_run_id") REFERENCES "replay_run"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "replay_result" ADD CONSTRAINT "replay_result_replay_run_id_fkey" FOREIGN KEY ("replay_run_id") REFERENCES "replay_run"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "replay_outcome" ADD CONSTRAINT "replay_outcome_replay_run_id_fkey" FOREIGN KEY ("replay_run_id") REFERENCES "replay_run"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "replay_comparison" ADD CONSTRAINT "replay_comparison_replay_run_id_fkey" FOREIGN KEY ("replay_run_id") REFERENCES "replay_run"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "replay_difference" ADD CONSTRAINT "replay_difference_replay_run_id_fkey" FOREIGN KEY ("replay_run_id") REFERENCES "replay_run"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "replay_technical_failure" ADD CONSTRAINT "replay_technical_failure_replay_run_id_fkey" FOREIGN KEY ("replay_run_id") REFERENCES "replay_run"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "replay_integrity_verification" ADD CONSTRAINT "replay_integrity_verification_replay_run_id_fkey" FOREIGN KEY ("replay_run_id") REFERENCES "replay_run"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analytics_execution" ADD CONSTRAINT "analytics_execution_query_definition_id_fkey" FOREIGN KEY ("query_definition_id") REFERENCES "analytics_query_definition"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analytics_result" ADD CONSTRAINT "analytics_result_execution_id_fkey" FOREIGN KEY ("execution_id") REFERENCES "analytics_execution"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analytics_metric_value" ADD CONSTRAINT "analytics_metric_value_result_id_fkey" FOREIGN KEY ("result_id") REFERENCES "analytics_result"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analytics_metric_value" ADD CONSTRAINT "analytics_metric_value_metric_definition_id_fkey" FOREIGN KEY ("metric_definition_id") REFERENCES "analytics_metric_definition"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conformance_rule_version" ADD CONSTRAINT "conformance_rule_version_rule_id_fkey" FOREIGN KEY ("rule_id") REFERENCES "conformance_rule"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conformance_result" ADD CONSTRAINT "conformance_result_run_id_fkey" FOREIGN KEY ("run_id") REFERENCES "conformance_run"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conformance_result" ADD CONSTRAINT "conformance_result_rule_version_id_fkey" FOREIGN KEY ("rule_version_id") REFERENCES "conformance_rule_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conformance_evidence" ADD CONSTRAINT "conformance_evidence_result_id_fkey" FOREIGN KEY ("result_id") REFERENCES "conformance_result"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conformance_issue" ADD CONSTRAINT "conformance_issue_result_id_fkey" FOREIGN KEY ("result_id") REFERENCES "conformance_result"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conformance_waiver" ADD CONSTRAINT "conformance_waiver_result_id_fkey" FOREIGN KEY ("result_id") REFERENCES "conformance_result"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "golden_scenario_version" ADD CONSTRAINT "golden_scenario_version_scenario_id_fkey" FOREIGN KEY ("scenario_id") REFERENCES "golden_scenario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "golden_scenario_run" ADD CONSTRAINT "golden_scenario_run_scenario_version_id_fkey" FOREIGN KEY ("scenario_version_id") REFERENCES "golden_scenario_version"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "golden_scenario_step_result" ADD CONSTRAINT "golden_scenario_step_result_run_id_fkey" FOREIGN KEY ("run_id") REFERENCES "golden_scenario_run"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "release_component" ADD CONSTRAINT "release_component_release_id_fkey" FOREIGN KEY ("release_id") REFERENCES "release_baseline"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "release_approval" ADD CONSTRAINT "release_approval_release_id_fkey" FOREIGN KEY ("release_id") REFERENCES "release_baseline"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "release_deployment_record" ADD CONSTRAINT "release_deployment_record_release_id_fkey" FOREIGN KEY ("release_id") REFERENCES "release_baseline"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "release_rollback_record" ADD CONSTRAINT "release_rollback_record_release_id_fkey" FOREIGN KEY ("release_id") REFERENCES "release_baseline"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_DatasetDuplicateGroupToDatasetSample" ADD CONSTRAINT "_DatasetDuplicateGroupToDatasetSample_A_fkey" FOREIGN KEY ("A") REFERENCES "dataset_duplicate_group"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_DatasetDuplicateGroupToDatasetSample" ADD CONSTRAINT "_DatasetDuplicateGroupToDatasetSample_B_fkey" FOREIGN KEY ("B") REFERENCES "dataset_sample"("id") ON DELETE CASCADE ON UPDATE CASCADE;

