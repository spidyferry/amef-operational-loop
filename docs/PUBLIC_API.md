# Public API

Public endpoints expose minimized Zone status only: canonical outcome, presentation state, S1-S4 when applicable, label, Reference Time, update age, declared confidence, limitations, and Operational Mode. Contributor identities, Evidence, raw observations, and precise provenance are not exposed.

## Prompt 18 public discovery controls

Public Facility and Zone endpoints support `page`, `page_size`, `search`, `operational_mode`, `outcome_type`, `sort` (`name`, `freshness`, `availability`) and `direction` (`asc`, `desc`). Responses include only public Facility/Zone metadata and minimized Current Status Projection fields. They use `Cache-Control: public, max-age=15, stale-while-revalidate=45` and ETag conditional responses. Raw Observation, Evidence, Artifact, Producer and contributor identity are excluded.
