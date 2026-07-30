# ParkEase AMEF Reference Implementation

ParkEase is a Docker-first reference implementation of the Adaptive Multi-Evidence Framework (AMEF) for uncertainty-aware parking status. The four AMEF processes are Qualification, Evaluation, Reasoning, and Learning. The four foundational representations are Observation, Evidence, Estimate, and Knowledge. Safe Abstention, Technical Intake, Validation, Quarantine, Reward, Dataset preparation, model development, analytics, and replay are supporting or external capabilities.

## Quick start

1. Copy `.env.example` to `.env` and generate non-default development secrets.
2. Run `docker compose up --build`.
3. Open `http://localhost:3000` and MinIO Console on the configured port.

Never use seeded development credentials in production. Production-style startup uses:

```bash
docker compose -f compose.yaml -f compose.prod.yaml up --build
```

Optional profiles:

```bash
docker compose --profile cv up --build
docker compose --profile model-runtime up --build
docker compose --profile observability up --build
docker compose --profile performance run --rm k6
```

## Validation

```bash
npm ci
npm run db:generate
npm run lint
npm run typecheck
npm run test
npm run build
npm run security:scan
npm run migration:check
npm run sbom
```

## Backup and restore validation

```bash
./scripts/backup/backup.sh
./scripts/backup/restore-validate.sh --manifest backups/<timestamp>
```

Restore execution is intentionally not exposed as a casual web action. See the operational runbooks in `docs/`.
