#!/bin/sh
# Inspect MinIO buckets and objects
# Usage: scripts/minio-inspect.sh
set -e

if [ ! -f .env ]; then
  echo "Error: .env file not found."
  exit 1
fi

ACCESS_KEY=$(grep MINIO_ACCESS_KEY .env | cut -d= -f2)
SECRET_KEY=$(grep MINIO_SECRET_KEY .env | cut -d= -f2)
BUCKET=$(grep MINIO_BUCKET .env | cut -d= -f2)
PORT=$(grep MINIO_PORT .env | cut -d= -f2)

echo "MinIO Bucket Inspection"
echo "========================"
echo "Endpoint: http://localhost:${PORT}"
echo "Bucket:   ${BUCKET}"
echo ""

docker compose exec -T minio mc alias set local http://localhost:9000 "$ACCESS_KEY" "$SECRET_KEY" 2>/dev/null
echo "Buckets:"
docker compose exec -T minio mc ls local/
echo ""
echo "Objects in ${BUCKET}:"
docker compose exec -T minio mc ls "local/${BUCKET}" --recursive 2>/dev/null || echo "(bucket empty or not accessible)"
