#!/bin/sh
set -eu
OUT=${1:-backups/$(date -u +%Y%m%dT%H%M%SZ)}; mkdir -p "$OUT"
: "${DATABASE_URL:?DATABASE_URL required}"; : "${MINIO_BUCKET:?MINIO_BUCKET required}"
pg_dump "$DATABASE_URL" --format=custom --file "$OUT/postgres.dump"
mc mirror --overwrite "local/$MINIO_BUCKET" "$OUT/minio"
find "$OUT" -type f -exec sha256sum {} \; > "$OUT/SHA256SUMS"
cat > "$OUT/manifest.json" <<MANIFEST
{"createdAt":"$(date -u +%FT%TZ)","applicationRelease":"${APP_VERSION:-unknown}","migrationLevel":"${MIGRATION_LEVEL:-unknown}","database":true,"minio":true,"containsEnvironmentSecrets":false}
MANIFEST
echo "$OUT"
