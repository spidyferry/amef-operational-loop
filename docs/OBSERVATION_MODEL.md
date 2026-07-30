# Observation Model

Prompt 08 introduces immutable, append-oriented `Observation` records and supporting records: `ObservationClaim`, `ObservationTargetAssertion`, `ObservationSubmission`, `ObservationExposure`, `ObservationArtifactReference`, `ObservationCorrectionRelation`, and `ObservationWithdrawal`.

Observation records preserve represented, submitted, received, and recorded time as separate temporal roles. An Observation is a submitted physical-condition claim; it is not Evidence, does not assert truth, and cannot directly produce an Estimate.

Semantic fields have no PATCH route. Corrections create a new Observation with mode `CORRECTION` and a `CORRECTS` relationship. Withdrawal preserves the original and adds a withdrawal record.
