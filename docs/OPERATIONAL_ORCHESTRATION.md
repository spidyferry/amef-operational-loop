# Operational Orchestration

Prompt 16 adds a PostgreSQL-backed worker that orchestrates the existing AMEF processes without changing their semantics: Evidence selection, Evaluation, relation analysis foundation, Reasoning, Sufficiency, and official outcome completion. Each execution is traced by immutable-style operational step records. The worker never treats Operational Mode as Candidate State.

A single official writer is enforced by a unique `(zone_id, reference_time)` constraint and a PostgreSQL advisory transaction lock. Configuration is resolved and frozen when the Processing Window is created. Existing process and outcome services remain authoritative.
