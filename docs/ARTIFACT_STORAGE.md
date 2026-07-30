# Artifact Storage

Artifacts use private MinIO objects and PostgreSQL metadata. Upload lifecycle: authorize metadata -> signed PUT -> object upload -> completion verification -> `AVAILABLE`. Completion checks object existence, declared length, media type policy, and hash declaration. Signed downloads expire after five minutes and require purpose plus audit.

Supported reference media are JPEG, PNG, JSON, and short MP4 under the configured size limit. Public monitor APIs never expose raw Artifact objects or signed URLs. Retention values are `ACTIVE`, `RETENTION_HOLD`, `SCHEDULED_FOR_DELETION`, `DELETED_UNDER_POLICY`, and `ARCHIVED`; policy deletion must preserve metadata tombstones and lineage.
