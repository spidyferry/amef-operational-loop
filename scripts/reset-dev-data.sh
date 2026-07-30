#!/bin/sh
# Reset all development data — WARNING: This deletes all data volumes.
# Usage: scripts/reset-dev-data.sh
set -e

echo "================================================"
echo "  WARNING: This will delete ALL data volumes."
echo "  All database records and MinIO artifacts"
echo "  will be permanently lost."
echo "================================================"
echo ""
read -r -p "Type 'DELETE' to confirm: " CONFIRM

if [ "$CONFIRM" != "DELETE" ]; then
  echo "Reset cancelled."
  exit 0
fi

echo "Stopping services and removing volumes..."
docker compose down -v
echo "Volumes removed. Rebuilding..."
docker compose up --build
