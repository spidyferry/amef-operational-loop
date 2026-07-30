# Seed Data — ParkEase AMEF Reference Implementation

## Overview

The seed script (`prisma/seed.ts`) is idempotent — it can be run multiple times without creating duplicate data. It uses `upsert` and `findFirst` patterns to check for existing records before creating.

## Seeded Data

### System Metadata

| Key                   | Value                                 |
| --------------------- | ------------------------------------- |
| system.initialized    | ISO timestamp of first initialization |
| system.version        | "0.1.0"                               |
| system.schema_version | "20260726000000"                      |

### Tenant

| Name                 | Slug | Status |
| -------------------- | ---- | ------ |
| ParkEase Demo Tenant | demo | active |

### Facility

| Name                   | Description                                                      |
| ---------------------- | ---------------------------------------------------------------- |
| ParkEase Demo Facility | Demo parking facility for ParkEase AMEF reference implementation |

### Zones

| Stable Key      | Name              | Capacity | Capacity Unit |
| --------------- | ----------------- | -------- | ------------- |
| gedung-a-zona-1 | Gedung A — Zona 1 | 100      | SLOT          |
| gedung-a-zona-2 | Gedung A — Zona 2 | 80       | SLOT          |
| gedung-a-zona-3 | Gedung A — Zona 3 | 50       | SLOT          |

Each zone has:

- One ZoneVersion (version 1)
- One ZoneCapacityVersion (version 1, status: active)
- One OperationalModeRecord (mode: OPEN, effective_until: null)

### Configuration

8 ConfigurationItems with 1 ACTIVE ConfigurationVersion each:

**Candidate State Boundaries (4 items):**

- `candidate_state.s1` — S1: 0 to 0.30 inclusive
- `candidate_state.s2` — S2: above 0.30 to 0.85 inclusive
- `candidate_state.s3` — S3: above 0.85 to below 1.00
- `candidate_state.s4` — S4: 1.00 inclusive, no upper bound

**Operational Parameters (4 items):**

- `operational.window_seconds` — 60
- `operational.cadence_seconds` — 60
- `freshness.very_fresh_boundary_seconds` — 10
- `entropy.high_entropy_threshold` — 0.70

### Migration Marker

| Name                             |
| -------------------------------- |
| 20260726000000_domain_foundation |

## What is NOT seeded

- No fake Estimates
- No fake Evidence
- No fake Observations
- No fake parking status
- No users (password hash nullable until Prompt 04)

## Running the Seed

```bash
# Via npm script
npm run db:seed

# Via Docker
docker compose exec app npx tsx prisma/seed.ts

# Via startup script (automatic)
docker compose up --build
```

The seed is safe to run multiple times.
