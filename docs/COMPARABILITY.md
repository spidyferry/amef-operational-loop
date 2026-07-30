# Comparability

Comparability is assessed before Conflict. A pair is checked for Facility, Zone, Zone Version, represented-time proximity, coverage, unit, vehicle-class, purpose, and semantic compatibility.

Outcomes are `COMPARABLE`, `PARTIALLY_COMPARABLE`, `NOT_COMPARABLE`, and `COMPARABILITY_TECHNICAL_FAILURE`. A `NOT_COMPARABLE` pair never receives a Conflict relation. Assessments are immutable and deterministically keyed by ordered Evaluation Result IDs.
