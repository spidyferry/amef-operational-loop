# Production Runbook

Use `compose.yaml` plus `compose.prod.yaml`. Create mounted secret files, disable demo seeds, review all migration SQL, run the full release check, verify backup and restore, run Golden Scenarios and conformance, and require a passing Release Gate before approval. Production startup must never run database reset or expose PostgreSQL/MinIO ports publicly.
