# ParkEase Container Fix

## Development

```bash
cp .env.example .env
docker compose -f compose.dev.yaml config
docker compose -f compose.dev.yaml up --build
```

## Standard container stack

```bash
docker compose config
docker compose up --build
```

PostgreSQL and MinIO are internal-only in the standard/production stack. Their host ports are exposed only by `compose.dev.yaml`.

## Production overlay

Create the Docker secret first:

```bash
mkdir -p secrets
openssl rand -base64 48 > secrets/auth_secret.txt
chmod 600 secrets/auth_secret.txt
```

Then run:

```bash
docker compose -f compose.yaml -f compose.prod.yaml config
docker compose -f compose.yaml -f compose.prod.yaml up --build -d
```

## Observability

```bash
docker compose --profile observability up -d
```

## Performance test

```bash
docker compose --profile performance run --rm k6
```
