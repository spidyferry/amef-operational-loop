#!/bin/sh
set -eu
PATTERN='(BEGIN (RSA|OPENSSH|EC) PRIVATE KEY|AKIA[0-9A-Z]{16}|password[[:space:]]*=[[:space:]]*[A-Za-z0-9]{12,}|secret[[:space:]]*=[[:space:]]*[A-Za-z0-9]{16,})'
if grep -RInE "$PATTERN" --exclude-dir=node_modules --exclude='*.md' --exclude='.env.example' .; then echo 'Potential secret detected' >&2; exit 1; fi
echo 'Secret scan passed (heuristic).'
