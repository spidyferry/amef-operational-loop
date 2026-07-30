# Contributor Flow

Prompt 19 implements a mobile-first contributor journey. A signed-in contributor selects a Facility and Zone, performs on-site association or explicitly chooses manual fallback, selects a report type, records represented time, reviews the submission, and sends it through the existing Technical Intake service.

Supported report modes are `CROWD_STATE_REPORT`, `CROWD_COUNT_REPORT`, and `CROWD_CONTEXT_REPORT`. Candidate-State input is restricted to S1-S4. Count claims must be non-negative. Context claims remain Observation Claims and do not become Evidence or an outcome directly.

Confirmation displays a shortened Observation identity, represented and recorded times, target, and Qualification-pending state. It does not claim agreement and does not fabricate rewards.
