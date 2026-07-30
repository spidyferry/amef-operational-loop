# CV Integration

The deterministic mock CV adapter accepts an available Artifact plus occupied-count fixture. It resolves active Capacity when available, derives represented time from Artifact capture time, calculates a Candidate-State claim S1-S4, and submits a `MODEL_INFERENCE` Observation through Technical Intake.

The external REST adapter provides timeout, schema validation, credential-header abstraction, idempotency input, and a simple circuit-open state after repeated failures. Local operation does not require an external service. `docker compose --profile cv up --build` enables the deterministic `cv-mock` HTTP service with `/health` and `/infer` endpoints.

The adapter does not access PostgreSQL directly and does not create Evidence, Estimate, Safe Abstention, Contextual Reliability, or Effective Contribution.
