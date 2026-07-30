# Backup and Restore

`./scripts/backup/backup.sh` creates PostgreSQL and MinIO backup material, a manifest, and SHA-256 inventory without copying `.env`. `restore-validate.sh` verifies package integrity only. Actual restore requires a clean target, operator confirmation, migration compatibility review, service restart, readiness checks, trace/projection rebuild, and Exact Replay verification.
