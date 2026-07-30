#!/bin/sh
set -eu
npx prisma validate
if grep -RInE 'DROP TABLE|DROP COLUMN|TRUNCATE|ALTER TABLE .* DROP' prisma/migrations; then echo 'Destructive SQL requires explicit review' >&2; exit 1; fi
if grep -RIl 'full Prisma-generated SQL pending\|migration marker' prisma/migrations | grep -q .; then echo 'Migration marker detected; release blocked' >&2; exit 1; fi
npx prisma migrate status
