# Reference Configuration

Material AMEF thresholds must be stored as Configuration Versions and resolved into an immutable Configuration Bundle.

## Candidate states

- S1 `[0, 0.30]`
- S2 `(0.30, 0.85]`
- S3 `(0.85, 1.00)`
- S4 `[1.00, infinity)`

The validator rejects gaps, changed inclusivity, overlap, negative lower boundaries, an upper bound on S4, and every occurrence of S5.

## Initial temporal configuration

- Operational window: 60 seconds
- Operational cadence: 60 seconds
- Very-Fresh boundary: 10 seconds
- High entropy threshold: 0.70

These are reference records, not UI constants. Later AMEF processes must use a frozen bundle.
