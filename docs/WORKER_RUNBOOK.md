# Worker Runbook

The `worker` Compose service uses the application image and runs `npx tsx scripts/operational-worker.ts`. It polls active Zones, records a heartbeat, opens idempotent one-minute windows, and executes closed windows. PostgreSQL locks and unique constraints protect against duplicate schedulers.

Environment variables: `WORKER_ID` and `WORKER_POLL_MS`. Inspect with `docker compose logs -f worker`. Restart with `docker compose restart worker`. Technical failures create retry and failure records; maximum attempts enter dead-letter state.
