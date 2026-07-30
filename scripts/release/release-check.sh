#!/bin/sh
set -eu
npm ci
npm run db:generate
npm run lint
npm run typecheck
npm run test
npm run build
./scripts/security/secret-scan.sh
./scripts/release/migration-check.sh
./scripts/release/create-sbom.sh
echo 'Source release checks passed. Docker, backup/restore, Golden Scenarios, conformance and Release Gate still require explicit commands.'
