# Database Model — ParkEase AMEF Reference Implementation

## Overview

ParkEase uses PostgreSQL as its sole authoritative data store, accessed through Prisma ORM. All IDs are UUIDs. All temporal fields use `TIMESTAMPTZ` for timezone-aware storage.

## Schema Overview

```mermaid
erDiagram
  tenant ||--o{ user : owns
  tenant ||--o{ facility : owns
  facility ||--o{ parking_zone : contains
  parking_zone ||--o{ zone_version : versions
  zone_version ||--o{ zone_capacity_version : capacities
  parking_zone ||--o{ operational_mode_record : modes
  tenant ||--o{ producer : registers
  producer ||--o{ producer_registration : has
  producer ||--o{ producer_credential_reference : has
  producer ||--o{ producer_scope : has
  producer ||--o{ artifact : produces
  artifact ||--o{ artifact_version : versions
  artifact_version ||--o{ artifact_storage_reference : stored
  configuration_item ||--o{ configuration_version : versions
  configuration_version ||--o{ configuration_approval : has
  configuration_version ||--o{ configuration_activation : has
  configuration_bundle ||--o{ configuration_bundle_entry : contains
  configuration_bundle_entry }o--|| configuration_version : references
```

## Model Groups

### Tenancy

- **Tenant** — multi-tenant isolation boundary

### Identity

- **User** — authenticated actor (email unique per tenant, password hash nullable until Prompt 04)
- **Role** — named role with permissions
- **Permission** — named capability
- **UserRole** — user-to-role mapping
- **RolePermission** — role-to-permission mapping

### Facilities and Zones

- **Facility** — parking facility owned by tenant
- **ParkingZone** — stable zone identity within a facility (stable_key unique per facility)
- **ZoneVersion** — versioned zone geometry and metadata (immutable after creation)
- **ZoneCapacityVersion** — versioned capacity (immutable after activation, positive capacity enforced by CHECK)
- **OperationalModeRecord** — operational mode separate from Candidate State (OPEN, CLOSED, RESTRICTED, MAINTENANCE, UNKNOWN_OPERATIONAL_MODE)

### Producers

- **Producer** — observation producer (HUMAN_CROWD, PARKING_OFFICER, FRAME_ANNOTATOR, CAMERA, MODEL_DEPLOYMENT, SYSTEM_IMPORT)
- **ProducerRegistration** — registration lifecycle (DRAFT, ACTIVE, SUSPENDED, REVOKED, RETIRED, COMPROMISED)
- **ProducerCredentialReference** — credential reference (no secrets stored)
- **ProducerScope** — scope of producer activity

### Artifacts

- **Artifact** — artifact metadata (private by default, no raw binary in PostgreSQL)
- **ArtifactVersion** — versioned artifact data (media type, size, content hash, capture time)
- **ArtifactStorageReference** — MinIO bucket and object key
- **ArtifactTransformation** — transformation lineage between artifact versions

### Configuration

- **ConfigurationItem** — configuration key with data type
- **ConfigurationVersion** — versioned configuration value (DRAFT → UNDER_REVIEW → APPROVED → ACTIVE → SUPERSEDED)
- **ConfigurationApproval** — approval record
- **ConfigurationActivation** — activation record
- **ConfigurationBundle** — immutable bundle of configuration versions
- **ConfigurationBundleEntry** — bundle-to-version mapping

### Technical

- **AuditEvent** — append-only audit log
- **SystemMetadata** — system-level key-value metadata
- **MigrationMarker** — migration tracking
- **OutboxEvent** — transactional outbox event
- **OutboxDeliveryAttempt** — delivery attempt record
- **IdempotencyRecord** — idempotency key and payload hash

## Database Constraints

### CHECK Constraints (Raw SQL)

| Table                   | Constraint              | Rule                                                                        |
| ----------------------- | ----------------------- | --------------------------------------------------------------------------- |
| zone_capacity_version   | capacity_positive       | `capacity > 0`                                                              |
| operational_mode_record | mode_valid              | `mode IN (OPEN, CLOSED, RESTRICTED, MAINTENANCE, UNKNOWN_OPERATIONAL_MODE)` |
| producer                | producer_type_valid     | `producer_type IN (HUMAN_CROWD, ...)`                                       |
| producer_registration   | status_valid            | `status IN (DRAFT, ACTIVE, ...)`                                            |
| artifact                | privacy_class_valid     | `privacy_class IN (PRIVATE, INTERNAL, PUBLIC)`                              |
| artifact_version        | size_bytes_non_negative | `size_bytes >= 0`                                                           |
| configuration_version   | status_valid            | `status IN (DRAFT, ...)`                                                    |
| configuration_version   | scope_type_valid        | `scope_type IN (global, tenant, ...)`                                       |

### Unique Constraints

| Table                      | Fields                            | Purpose                      |
| -------------------------- | --------------------------------- | ---------------------------- |
| tenant                     | slug                              | Unique tenant slug           |
| user                       | (tenant_id, email)                | Email unique per tenant      |
| parking_zone               | (facility_id, stable_key)         | Stable zone identity         |
| zone_version               | (zone_id, version_number)         | Version uniqueness           |
| zone_capacity_version      | (zone_version_id, version_number) | Capacity version uniqueness  |
| configuration_item         | key                               | Unique config key            |
| configuration_version      | (item_id, version_number)         | Version uniqueness           |
| idempotency_record         | (scope, key)                      | Unique idempotency scope+key |
| artifact_storage_reference | (bucket, object_key)              | Unique storage reference     |

## Future: PostGIS

Geometry is currently stored as GeoJSON-compatible JSONB. PostGIS may be added in the future for spatial queries, but is not included at this stage to avoid extension complexity.
