# Dependency Model

Dependency is separate from Conflict. It records shared information origins such as `SAME_ARTIFACT`, `SAME_CAMERA_STREAM`, `SAME_MODEL_OUTPUT`, `COPIED_REPORT`, `RELAYED_INFORMATION`, `ESTIMATE_EXPOSURE`, `SHARED_PHYSICAL_SOURCE`, `SHARED_UPSTREAM_PROVIDER`, `DUPLICATE_EQUIVALENT_REPORT`, and `UNKNOWN_DEPENDENCY`.

Each relation stores confidence, basis, source records, method version, limitations, and a deterministic information-group candidate key. Evidence identities are never merged. Group capping is deferred to Reasoning in Prompt 13.
