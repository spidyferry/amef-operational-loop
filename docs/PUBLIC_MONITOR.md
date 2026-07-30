# Public Parking Monitor

Prompt 18 turns the public surface into a mobile-first Facility and Zone discovery flow. All parking status presentation reads only `CurrentStatusProjection`; the UI and public APIs never perform Qualification, Evaluation, Reasoning, fusion, or Candidate-State selection.

## Journeys

- `/facilities`: search, Operational Mode and outcome filters, safe sorting, Zone counts and latest update summary.
- `/facilities/{facilityId}`: Facility metadata, local geometry diagram with accessible list fallback, Capacity and Current Status cards.
- `/facilities/{facilityId}/zones/{zoneId}`: canonical outcome, presentation state, Operational Mode, Capacity, Zone Version, Reference Time, age, confidence, limitations and safety interpretation.

Polling refreshes every 15 seconds. ETag conditional requests avoid duplicate UI updates. The client does not recompute status.
