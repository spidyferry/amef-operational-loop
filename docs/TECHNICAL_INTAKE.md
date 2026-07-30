# Technical Intake

Technical Intake occurs before and outside Qualification. It performs authentication, permission checks, JSON/media and payload-size validation, idempotency, active Producer Registration checks, target and Artifact existence checks, timestamp syntax validation, and request/correlation capture.

It explicitly does not determine truth, calculate Contextual Reliability, establish Evidence, calculate Candidate-State outcomes, or execute Reasoning.

`POST /api/observations` requires `Content-Type: application/json` and an `Idempotency-Key`. Equivalent payload replay returns the existing Observation. Reuse of the key with a different payload returns `IDEMPOTENCY_CONFLICT`.
