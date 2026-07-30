#!/bin/sh
set -eu
[ "${1:-}" = "--manifest" ] || { echo 'Usage: restore-validate.sh --manifest <backup-dir>' >&2; exit 2; }; DIR=$2
[ -f "$DIR/manifest.json" ] && [ -f "$DIR/SHA256SUMS" ]
(cd "$DIR" && sha256sum -c SHA256SUMS)
echo 'Backup integrity verified. Restore execution requires an explicit clean target and operator confirmation.'
