# Audit Model

Prompt 29 extends the append-oriented `AuditEvent` foundation with redacted payload, actor snapshot, resource references, access records, exports, retention records, and per-tenant integrity links.

Material events use deterministic canonical serialization, a previous-record hash, and a current hash. The mechanism is a tamper-evident audit chain; it is not a blockchain. Chain verification reports `VERIFIED`, `MISSING_LINK`, `HASH_MISMATCH`, `EMPTY_CHAIN`, or technical failure. Verification failure never mutates domain records.

Audit payloads must exclude passwords, API keys, access tokens, MinIO secrets, unnecessary precise location, sensitive Artifact content, and unnecessary full request bodies.
