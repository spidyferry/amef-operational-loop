# Release Runbook

Use a clean checkout; validate environment; install locked dependencies; generate Prisma client; lint; typecheck; run unit, integration, architecture, security, privacy, replay, conformance, Golden Scenario, accessibility and E2E tests; build; run Docker smoke; verify backup and restore; generate SBOM; create Release Baseline; run Release Gate; obtain approval; deploy; monitor; preserve rollback target.
