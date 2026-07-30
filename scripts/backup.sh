#!/bin/sh
# Backup PostgreSQL database
# Usage: scripts/backup.sh [output_file]
set -e

OUTPUT="${1:-backup.sql}"

if [ ! -f .env ]; then
  echo "Error: .env file not found. Copy .env.example to .env first."
  exit 1
fi

echo "Backing up PostgreSQL to ${OUTPUT}..."
docker compose exec -T postgres pg_dump -U "$(grep POSTGRES_USER .env | cut -d= -f2)" "$(grep POSTGRES_DB .env | cut -d= -f2)" > "$OUTPUT"
echo "Backup saved to ${OUTPUT}"
