#!/bin/sh
set -eu

if [ -n "${AUTH_SECRET_FILE:-}" ]; then
  if [ ! -r "${AUTH_SECRET_FILE}" ]; then
    echo "[worker] AUTH_SECRET_FILE is not readable: ${AUTH_SECRET_FILE}" >&2
    exit 1
  fi
  AUTH_SECRET="$(cat "${AUTH_SECRET_FILE}")"
  export AUTH_SECRET
fi

if [ -z "${AUTH_SECRET:-}" ]; then
  echo "[worker] AUTH_SECRET or AUTH_SECRET_FILE is required." >&2
  exit 1
fi

DB_HOST="${POSTGRES_HOST:-postgres}"
DB_PORT="${POSTGRES_PORT:-5432}"
DB_USER="${POSTGRES_USER:?POSTGRES_USER is required}"
DB_NAME="${POSTGRES_DB:?POSTGRES_DB is required}"
MAX_ATTEMPTS="${DB_WAIT_MAX_ATTEMPTS:-60}"
ATTEMPT=1

echo "[worker] Waiting for PostgreSQL at ${DB_HOST}:${DB_PORT}..."
until pg_isready -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" >/dev/null 2>&1; do
  if [ "$ATTEMPT" -ge "$MAX_ATTEMPTS" ]; then
    echo "[worker] PostgreSQL did not become ready after ${MAX_ATTEMPTS} attempts." >&2
    exit 1
  fi
  ATTEMPT=$((ATTEMPT + 1))
  sleep 2
done

exec npx --no-install tsx scripts/operational-worker.ts
