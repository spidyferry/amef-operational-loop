# Correction and Withdrawal

Correction is append-only. `POST /api/observations/{id}/corrections` creates a new Observation and then records the correction reason and corrected-field mapping. The original Observation is never overwritten.

Withdrawal is also append-oriented. `POST /api/observations/{id}/withdrawals` records actor, reason, notes, and withdrawal time. It marks future eligibility through lifecycle state while preserving historical identity, claims, lineage, and prior memberships.
