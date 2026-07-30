# Release Gate

A release fails when any required gate is false: critical semantic invariants, migrations, build, required tests, exact replay fixture, complete traceability, no S5, no secrets, security resolution, backup restore, Docker startup, and health checks. Release Gate assessment is append-oriented and does not change operational records.
