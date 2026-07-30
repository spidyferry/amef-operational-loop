# Evaluation Engine

Evaluation is the second AMEF process. It creates context-specific, immutable results and never updates Evidence. Each context freezes target, purpose, Reference Time, Zone Version, current-context snapshot, method versions, and a Configuration Bundle. Batch execution records per-Evidence completion or technical failure and emits transactional outbox events.
