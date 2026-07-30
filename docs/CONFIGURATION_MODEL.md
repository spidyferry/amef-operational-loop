# Configuration Model — ParkEase AMEF Reference Implementation

## Overview

ParkEase configuration is versioned, scoped, and immutable after approval. Configuration values are never hardcoded in the UI — they are stored as database records and read through the configuration repository.

## Configuration Items

Each configuration key is a `ConfigurationItem` with a data type (string, number, boolean, object). Each item can have multiple `ConfigurationVersion` records.

## Version Lifecycle

```mermaid
stateDiagram-v2
  [*] --> DRAFT: created
  DRAFT --> UNDER_REVIEW: submitted
  UNDER_REVIEW --> APPROVED: approved
  UNDER_REVIEW --> REJECTED: rejected
  APPROVED --> SCHEDULED: scheduled
  SCHEDULED --> ACTIVE: activated
  ACTIVE --> SUPERSEDED: replaced by newer version
  ACTIVE --> ROLLED_BACK: rolled back
  SUPERSEDED --> RETIRED: retired
  ROLLED_BACK --> RETIRED: retired
  REJECTED --> [*]
  RETIRED --> [*]
```

## Immutability

- **Approved Configuration Versions are immutable.** Once a version is approved, its value cannot be changed.
- **Configuration Bundles are immutable.** Once frozen, a bundle's entries cannot be added or removed.
- **Historical records are not recomputed** using the latest configuration. A Reasoning Episode uses the configuration that was active at the time.

## Scopes

Configuration can be scoped to:

| Scope         | Description                                                |
| ------------- | ---------------------------------------------------------- |
| `global`      | Applies to all tenants and environments                    |
| `tenant`      | Applies to a specific tenant                               |
| `facility`    | Applies to a specific facility                             |
| `zone`        | Applies to a specific parking zone                         |
| `process`     | Applies to a specific AMEF process                         |
| `purpose`     | Applies to a specific purpose (e.g., training, evaluation) |
| `environment` | Applies to a specific environment (dev, staging, prod)     |

## Seeded Configuration

The initial Reference Configuration is seeded by the idempotent seed script:

### Candidate State Boundaries

| State | Lower | Lower Inclusive | Upper | Upper Inclusive |
| ----- | ----- | --------------- | ----- | --------------- |
| S1    | 0.00  | true            | 0.30  | true            |
| S2    | 0.30  | false           | 0.85  | true            |
| S3    | 0.85  | false           | 1.00  | false           |
| S4    | 1.00  | true            | null  | false           |

**There is no S5.**

### Operational Parameters

| Key                                   | Value | Description                          |
| ------------------------------------- | ----- | ------------------------------------ |
| operational.window_seconds            | 60    | Operational window in seconds        |
| operational.cadence_seconds           | 60    | Reasoning episode cadence in seconds |
| freshness.very_fresh_boundary_seconds | 10    | Very Fresh boundary in seconds       |
| entropy.high_entropy_threshold        | 0.70  | High Entropy threshold               |

## Configuration Bundle

A `ConfigurationBundle` is a frozen collection of `ConfigurationVersion` records. A Reasoning Episode uses exactly one Configuration Bundle. Once frozen (`frozen_at` is set), the bundle is immutable — entries cannot be added, removed, or modified.

## Prompt 07 lifecycle and resolution

Configuration Versions use DRAFT, UNDER_REVIEW, APPROVED, SCHEDULED, ACTIVE, SUPERSEDED, ROLLED_BACK, RETIRED, or REJECTED. Approved and later governed versions are semantically immutable; changes require a new version.

Resolution is scope-specific and effective-time aware. Each frozen Configuration Bundle stores its target context, Reference Time, environment, ordered resolved entries, source versions, value snapshots, and SHA-256 content hash. Bundle entries are snapshots and cannot be silently recomputed against later configuration.

Reward policy validation prohibits reward-for-agreement and fields that would alter Contextual Reliability, Potential Influence, Effective Contribution, or Estimate confidence.
