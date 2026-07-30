# Qualification Engine

Qualification is the first AMEF process. It is claim-specific, purpose-specific, immutable, rule-versioned, Configuration-driven, and traceable. It determines whether a claim is eligible to become Evidence for a stated purpose; it does **not** determine whether the physical claim is true.

Execution is synchronous for the MVP but represented as a `QualificationEpisode`, allowing future asynchronous dispatch. Each episode freezes a Configuration Bundle and produces one immutable `QualificationRecord` per selected claim. A manual re-run always creates a new episode.

## Outcomes

Exactly four outcomes exist: `QUALIFIED`, `QUALIFIED_WITH_LIMITATIONS`, `NOT_QUALIFIED`, and `QUALIFICATION_TECHNICAL_FAILURE`. Technical failure is never mapped to `NOT_QUALIFIED`.

## Evidence transaction

For `QUALIFIED` or `QUALIFIED_WITH_LIMITATIONS`, the Qualification Record, Evidence, and `EvidenceEstablished` outbox event are committed in the same PostgreSQL transaction. `NOT_QUALIFIED` and technical failure create no Evidence. There is no direct Evidence creation API.
