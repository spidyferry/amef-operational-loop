# Docker Runbook — ParkEase AMEF Reference Implementation

## Quick Start

```bash
# Build and start all services
docker compose up --build

# Start in background
docker compose up -d --build
```

## Services

| Service       | Port | Description          |
| ------------- | ---- | -------------------- |
| app           | 3000 | Next.js application  |
| postgres      | 5432 | PostgreSQL database  |
| minio         | 9000 | MinIO object storage |
| minio-console | 9001 | MinIO web console    |

## Authentication in Docker

- **AUTH_SECRET** must be set in environment or `.env`
- Demo users are created by the seed script on startup
- Cookies work on local HTTP (Secure flag is off in development)
- Production mode sets `Secure` cookie flag

## Common Operations

### Run migrations

```bash
docker compose exec app npx prisma migrate deploy
```

### Run seed

```bash
docker compose exec app npx tsx prisma/seed.ts
```

### Reset development data

```bash
./scripts/reset-dev-data.sh
```

### View logs

```bash
docker compose logs -f app
docker compose logs -f postgres
```

### Check health

```bash
curl http://localhost:3000/api/health/live
curl http://localhost:3000/api/health/ready
```

### Access MinIO console

Open http://localhost:9001 in your browser.

## Database Volume

- PostgreSQL data persists in a Docker volume (`pgdata`)
- Volume survives container restarts
- Volume is only removed by explicit `docker compose down -v` or `./scripts/reset-dev-data.sh`

## MinIO Volume

- MinIO data persists in a Docker volume (`minio-data`)
- Volume survives container restarts

## Production Build

- Next.js standalone output mode
- No dependency on generated files from host
- `tsx` and `esbuild` are copied into the runtime image for seed execution
- Prisma client is copied into the runtime image

## Troubleshooting

### Cannot login after fresh start

1. Check that migrations ran: `docker compose exec app npx prisma migrate deploy`
2. Check that seed ran: `docker compose exec app npx tsx prisma/seed.ts`
3. Verify AUTH_SECRET is set: `docker compose exec app env | grep AUTH_SECRET`

### Session not persisting

1. Check cookie settings in browser dev tools
2. Ensure AUTH_SECRET is consistent across restarts
3. On HTTP (development), Secure flag should be off

### Admin API returns 401

- Ensure you are logged in (session cookie present)
- Check that the user has the required role/permission

## Operational worker

`docker compose up --build` starts the `worker` service. View its logs with `docker compose logs -f worker`. The worker uses PostgreSQL locking, so an accidental duplicate scheduler cannot create a second official episode for the same Zone and Reference Time.

## Optional CV mock profile

The base stack does not require a CV service:

```bash
docker compose up --build
```

Start the deterministic no-GPU fixture adapter with:

```bash
docker compose --profile cv up --build
```

Health endpoint inside the Compose network: `http://cv-mock:4010/health`. The service has no database credentials and no cloud dependency.

## Optional model runtime profile

```bash
docker compose --profile model-runtime up --build
```

The deterministic local runtime uses a pinned Node image, exposes a health endpoint, requires no GPU or cloud dependency, has no database access, and communicates through the model output contract. A real YOLO adapter can replace it later without changing AMEF boundaries.
