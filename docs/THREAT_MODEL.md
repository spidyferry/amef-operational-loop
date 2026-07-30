# Threat Model

Assets include tenant data, semantic AMEF records, credentials, private Artifacts, model and Dataset lineage, audit integrity, Configuration, Knowledge, release baselines, and availability. Trust boundaries include browser/app, app/database, app/MinIO, worker/outbox, external producers, model runtimes, administrators, and exports.

Covered threats include unauthenticated attack, malicious contributors, compromised producers/cameras/model deployments, privileged insiders, cross-tenant access, replay and idempotency abuse, credential theft, Artifact and precise-location leakage, enumeration, audit/Configuration/Knowledge tampering, model supply-chain compromise, Dataset poisoning, reward gaming, denial of service, duplicate workers, stale deployments, and dependency outage.

Primary mitigations are tenant-scoped authorization, append-oriented lineage, signed private Artifact access, minimized public DTOs, idempotency, rate limits, immutable Configuration/Knowledge/model/Dataset versions, governed activation, audit hash chains, release gates, backups, and rebuildable projections. Residual risks require monitoring, incident response, credential rotation, producer revocation, prospective rollback, and restore testing.
