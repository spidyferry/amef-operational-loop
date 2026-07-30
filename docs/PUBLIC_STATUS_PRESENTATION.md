# Public Status Presentation

Canonical outcome and presentation state are separate.

- `ESTIMATE`: show S1-S4 only, label, Reference Time, age, confidence, limitations and Operational Mode.
- `SAFE_ABSTENTION`: show `Unavailable`, sanitized reasons, no Candidate State and no S5.
- `NO_OPERATIONAL_RECORD`: show “Belum ada hasil operasional AMEF untuk Zona ini.” It is not zero occupancy, Safe Abstention, or technical failure.
- `PUBLICATION_TECHNICAL_FAILURE`: show “Status tidak dapat dimuat karena gangguan teknis.” It is not epistemic Unavailable.
- `STALE`: retain the last-known Estimate where policy allows and show a warning that conditions may have changed.

Operational Mode remains independent, so combinations such as S1 + CLOSED and Unavailable + MAINTENANCE remain valid.
