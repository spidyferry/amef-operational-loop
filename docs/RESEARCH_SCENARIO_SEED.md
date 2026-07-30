# ParkEase Thesis Minimum Research Seed

## Purpose

This package seeds the controlled input data required for the minimum thesis demonstration:

- one controlled Parking Zone;
- one frozen configuration baseline;
- one CV/model producer;
- one direct field producer;
- one independent validation producer;
- exactly 20 planned Reasoning Episodes;
- four controlled scenarios, five episodes each;
- Validation Reference inputs for one prospective Learning/Knowledge demonstration.

The package deliberately does **not** insert Evaluation Results, Reasoning outcomes, Estimates, Safe Abstentions, or Knowledge Versions. Those records must be produced by the ParkEase runtime so they remain valid experimental evidence.

## Scenario matrix

| Scenario | Episode codes | Count | Expected purpose |
|---|---|---:|---|
| Evidence adequate and aligned | ALN-01..ALN-05 | 5 | Produce S1-S4 Substantive Estimates |
| Simple Conflict | CON-01..CON-05 | 5 | Record Conflict and produce Estimate or Safe Abstention according to Sufficiency |
| Stale/temporally irrelevant Evidence | TMP-01..TMP-05 | 5 | Demonstrate temporal reduction and stale-Evidence exclusion |
| No adequate Evidence | ABS-01..ABS-05 | 5 | Produce Safe Abstention/Unavailable without S5 |

Total: **20 planned Reasoning Episodes**, the lower bound specified by the thesis methodology.

## Frozen baseline

- Zone code: `PE-THESIS-Z01`
- Capacity: 20 CAR slots
- Fusion window: 60 seconds
- Very Fresh boundary: 10 seconds
- Current Evidence horizon: 120 seconds
- S1: `[0, 0.30]`
- S2: `(0.30, 0.85]`
- S3: `(0.85, 1.00)`
- S4: `[1.00, infinity)`
- `Unavailable` is a Safe Abstention presentation label, never S5.

## Installation

Copy the additive files into the corresponding paths in the current ParkEase project. Do not replace the current schema, migrations, Docker files, or existing production seed.

Add these scripts to `package.json`:

```json
{
  "scripts": {
    "db:seed:research": "tsx scripts/research/seed-research-scenarios.ts",
    "test:research-fixtures": "vitest run tests/unit/research/research-scenario-definitions.test.ts"
  }
}
```

## Prerequisites

Run the normal seed first because the research seed uses the demo tenant and distinct researcher, contributor, and officer actors:

```bash
npm run db:seed
```

Required actor accounts default to:

- `researcher@parkease.local`
- `contributor@parkease.local`
- `officer@parkease.local`

The environment variables `SEED_RESEARCHER_EMAIL`, `SEED_CONTRIBUTOR_EMAIL`, and `SEED_OFFICER_EMAIL` may override them.

## Run

Use a deterministic base time for reproducible thesis data:

```bash
RESEARCH_SEED_BASE_TIME="2026-08-01T08:00:00.000Z" npm run db:seed:research
```

For Docker:

```bash
docker compose exec \
  -e RESEARCH_SEED_BASE_TIME="2026-08-01T08:00:00.000Z" \
  app npx tsx scripts/research/seed-research-scenarios.ts
```

The command is designed to be idempotent. It creates or reuses the same controlled Observations through fixed idempotency keys and reuses completed Qualification records.

## Output

The command writes:

```text
research-output/research-seed-manifest.json
```

The manifest contains:

- research cohort and baseline identifiers;
- 20 episode definitions;
- expected outcomes fixed before runtime execution;
- Observation IDs;
- Qualification outcomes;
- established Evidence IDs;
- learning-source and prospective-use markers.

## Experimental integrity

The expected outcome is stored only in the fixture/manifest and Golden Scenario definition. It is not written into Estimate or Safe Abstention tables. Actual outcomes must be produced by the system and then compared with the fixed expectation.

Validation Reference Observations use `VALIDATION_REFERENCE`, while operational CV and direct field inputs use `CURRENT_OPERATIONAL_ESTIMATION`. This keeps validation separate from the Evidence used to form the historical Estimate.

## Next implementation stage

The next script should execute, for each fixture:

1. Evaluation Context creation;
2. Evaluation execution;
3. simple Conflict analysis;
4. Reasoning Episode creation and basis freeze;
5. Candidate-State support calculation;
6. Evidential Sufficiency assessment;
7. Estimate or Safe Abstention completion;
8. expected-versus-actual assertion;
9. traceability audit;
10. one Validation → Learning → Knowledge prospective demonstration.
