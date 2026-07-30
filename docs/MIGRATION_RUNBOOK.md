# Migration Runbook

Run `prisma validate`, verify checksums and pending migrations, inspect destructive SQL, assess non-null and index safety, take a verified backup when required, acquire the deployment lock, deploy migrations, record migration audit, and validate readiness. The Prompt 31 migration is intentionally a marker until generated and reviewed; Release Gate must fail while a marker remains.
