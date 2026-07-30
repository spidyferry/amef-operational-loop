# Trace Graph

Node types cover all major AMEF representations, processes, external workflows, Configuration, Zone/Capacity versions, Artifacts, models, datasets, and release metadata. Edge vocabulary includes `DERIVED_FROM`, `QUALIFIED_FROM`, `EVALUATED_IN`, `INCLUDED_IN`, `CONTRIBUTED_TO`, `PRODUCED_BY`, `PUBLISHED_AS`, `USES_KNOWLEDGE`, `USES_CONFIGURATION`, `USES_METHOD`, `USES_ARTIFACT`, `USES_MODEL`, `CORRECTS`, `WITHDRAWS`, `TRIGGERED`, and `RESOLVED_BY`.

The projection is idempotent and tenant-scoped. Projection failure is isolated from the Operational Loop.
