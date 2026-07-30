# Temporal Field Policy — ParkEase AMEF Reference Implementation

## Overview

ParkEase uses multiple temporal fields with distinct semantics. A single generic `timestamp` field is never used. All temporal fields use PostgreSQL `TIMESTAMPTZ(3)` for timezone-aware storage.

## Temporal Fields

| Field             | Type        | Semantics                                                           | Used By                                                                       |
| ----------------- | ----------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `created_at`      | TIMESTAMPTZ | When the record was first created in the database                   | All tables                                                                    |
| `updated_at`      | TIMESTAMPTZ | When a mutable administrative record was last updated               | Mutable records only                                                          |
| `effective_from`  | TIMESTAMPTZ | When a versioned record becomes effective                           | ZoneVersion, ZoneCapacityVersion, OperationalModeRecord, ConfigurationVersion |
| `effective_until` | TIMESTAMPTZ | When a versioned record stops being effective (null = still active) | Same as above                                                                 |
| `recorded_at`     | TIMESTAMPTZ | When a fact was recorded (may differ from when it occurred)         | Versioned records, AuditEvent                                                 |
| `occurred_at`     | TIMESTAMPTZ | When an event actually occurred in the world                        | AuditEvent, OutboxEvent                                                       |
| `activated_at`    | TIMESTAMPTZ | When a capacity version was activated                               | ZoneCapacityVersion                                                           |
| `approved_at`     | TIMESTAMPTZ | When a configuration version was approved                           | ConfigurationVersion, ConfigurationApproval                                   |
| `published_at`    | TIMESTAMPTZ | When an outbox event was successfully published                     | OutboxEvent                                                                   |
| `failed_at`       | TIMESTAMPTZ | When an outbox event failed permanently                             | OutboxEvent                                                                   |
| `dead_letter_at`  | TIMESTAMPTZ | When an outbox event moved to dead-letter                           | OutboxEvent                                                                   |
| `capture_time`    | TIMESTAMPTZ | When an artifact was captured (physical time)                       | ArtifactVersion                                                               |
| `upload_time`     | TIMESTAMPTZ | When an artifact was uploaded to the system                         | ArtifactVersion                                                               |
| `disabled_at`     | TIMESTAMPTZ | When a user was soft-disabled                                       | User                                                                          |
| `completed_at`    | TIMESTAMPTZ | When an idempotency operation completed                             | IdempotencyRecord                                                             |

## Rules

1. **`created_at` is always set** — every record has a creation timestamp.
2. **`updated_at` is only for mutable administrative records** — append-only records (Observation, Evidence, Estimate, AuditEvent) do not have `updated_at`.
3. **`effective_from` / `effective_until` define validity intervals** — a record is effective when `effective_from <= now AND (effective_until IS NULL OR effective_until > now)`.
4. **`recorded_at` may differ from `occurred_at`** — for audit events and outbox events, the time the event occurred in the world may differ from when it was recorded in the database.
5. **`capture_time` is physical time** — for artifacts, this is when the photo/sensor reading was captured, not when it was uploaded.
6. **No generic `timestamp` field** — each temporal field has a specific semantic purpose.

## Timezone Handling

All timestamps are stored as `TIMESTAMPTZ(3)` (timezone-aware with millisecond precision). PostgreSQL stores everything in UTC internally, and clients receive ISO 8601 strings with UTC offset.

The application's `Clock` abstraction (`SystemClock`, `FixedClock`) provides `now()` and `nowIso()` for consistent time access.
