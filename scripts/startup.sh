#!/bin/sh
set -eu

load_file_secret() {
  variable_name="$1"
  file_variable_name="${variable_name}_FILE"

  eval "file_path=\${${file_variable_name}:-}"
  if [ -n "${file_path}" ]; then
    if [ ! -r "${file_path}" ]; then
      echo "[startup] Secret file ${file_path} for ${variable_name} is not readable." >&2
      exit 1
    fi

    secret_value="$(cat "${file_path}")"
    export "${variable_name}=${secret_value}"
  fi
}

load_file_secret AUTH_SECRET

if [ -z "${AUTH_SECRET:-}" ]; then
  echo "[startup] AUTH_SECRET or AUTH_SECRET_FILE is required." >&2
  exit 1
fi

DB_HOST="${POSTGRES_HOST:-postgres}"
DB_PORT="${POSTGRES_PORT:-5432}"
DB_USER="${POSTGRES_USER:?POSTGRES_USER is required}"
DB_NAME="${POSTGRES_DB:?POSTGRES_DB is required}"

MAX_ATTEMPTS="${DB_WAIT_MAX_ATTEMPTS:-60}"
ATTEMPT=1

echo "[startup] Waiting for PostgreSQL at ${DB_HOST}:${DB_PORT}..."

until pg_isready -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" >/dev/null 2>&1; do
  if [ "$ATTEMPT" -ge "$MAX_ATTEMPTS" ]; then
    echo "[startup] PostgreSQL did not become ready after ${MAX_ATTEMPTS} attempts." >&2
    exit 1
  fi

  echo "[startup] PostgreSQL not ready; retrying in 2 seconds (${ATTEMPT}/${MAX_ATTEMPTS})..."
  ATTEMPT=$((ATTEMPT + 1))
  sleep 2
done

echo "[startup] PostgreSQL is ready."
echo "[startup] Applying Prisma migrations..."
npx --no-install prisma migrate deploy

echo "[startup] Running idempotent seed..."
npm run db:seed

echo "[startup] Starting Next.js application..."
exec node server.js
