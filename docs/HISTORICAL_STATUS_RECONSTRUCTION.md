# Historical Status Reconstruction

Historical reconstruction answers what the public monitor showed for a Zone at time T. It selects the latest Publication Record that had occurred by T using reference time, publication time, and deterministic ID ordering; then resolves Operational Mode and staleness as a query.

The query never rewrites `CurrentStatusProjection`. Release Baseline support is retained as an explicit lineage field and remains a Prompt 30 dependency.
