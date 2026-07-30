#!/bin/sh
set -eu
mkdir -p dist
npx @cyclonedx/cyclonedx-npm --output-file dist/sbom.cdx.json || { npm ls --all --json > dist/package-inventory.json; echo 'CycloneDX utility unavailable; package inventory generated.'; }
sha256sum package-lock.json > dist/package-lock.sha256
