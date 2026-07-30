# Publication Model

Publication is a projection-only layer. It consumes committed `EstimateProduced` and `SafeAbstentionProduced` events and never performs Qualification, Evaluation, Reasoning, or fusion. `PublicationRecord` preserves the authoritative outcome reference; `CurrentStatusProjection` is replaceable only by deterministic ordering rules.
