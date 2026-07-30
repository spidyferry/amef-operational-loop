#!/bin/sh
# Restore PostgreSQL database from a SQL dump
# Usage: scripts/restore.sh <input_file>
set -e

INPUT="${1:-backup.sql}"

if [ ! -f "$INPUT" ]; then
  echo "Error: File ${INPUT} not found."
  exit 1
fi

if [ ! -f .env ]; then
  echo "Error: .env file not found."
  exit 1
fi

echo "Restoring PostgreSQL from ${INPUT}..."
docker compose exec -T postgres psql -U "$(grep POSTGRES_USER .env | cut -d= -f2)" "$(grep POSTGRES_DB .env | cut -d= -f2)" < "$INPUT"
echo "Restore complete from ${INPUT}"
