# Module Responsibility Matrix — ParkEase AMEF Reference Implementation

This matrix maps each module to its responsibilities, owned records, AMEF processes, and foundational representations.

## Legend

- **FR**: Foundational Representation
- **P**: AMEF Process

## Matrix

| Module        | Responsibility                                | Owned Records                                              | Process       | FR          | Dependencies                                            |
| ------------- | --------------------------------------------- | ---------------------------------------------------------- | ------------- | ----------- | ------------------------------------------------------- |
| identity      | User auth & identity                          | User, Session                                              | —             | —           | —                                                       |
| tenancy       | Multi-tenant isolation                        | Tenant                                                     | —             | —           | —                                                       |
| facilities    | Parking facility mgmt                         | Facility                                                   | —             | —           | tenancy                                                 |
| zones         | Parking zone & version mgmt                   | ParkingZone, ZoneVersion, Capacity                         | —             | —           | facilities                                              |
| configuration | Config versioning & bundles                   | ConfigurationVersion, ConfigurationBundle                  | —             | —           | —                                                       |
| artifacts     | Artifact storage (MinIO)                      | ArtifactRef                                                | —             | —           | —                                                       |
| producers     | Producer registration & confidence            | Producer                                                   | —             | —           | —                                                       |
| observations  | Observation intake, correction, withdrawal    | Observation, ObservationClaim                              | —             | Observation | producers, zones                                        |
| qualification | Qualification process                         | QualificationRecord                                        | Qualification | —           | observations                                            |
| evidence      | Evidence lifecycle (from Qualification only)  | Evidence                                                   | —             | Evidence    | qualification                                           |
| evaluation    | Evaluation process (context-specific)         | EvaluationResult, EvaluationContext                        | Evaluation    | —           | evidence                                                |
| reasoning     | Reasoning process (frozen basis, sufficiency) | ReasoningEpisode, SufficiencyResult, EffectiveContribution | Reasoning     | —           | evaluation, configuration, knowledge                    |
| outcomes      | Estimate & Safe Abstention records            | Estimate                                                   | —             | Estimate    | reasoning                                               |
| publication   | Outcome publication (no hidden fusion)        | PublicationRecord                                          | —             | —           | outcomes                                                |
| human-tasks   | Human-in-the-loop tasks (external)            | HumanTask, HumanResponse                                   | —             | —           | observations                                            |
| validation    | Validation references (external)              | ValidationReference                                        | —             | —           | outcomes                                                |
| quarantine    | Quarantine cases (external)                   | QuarantineCase                                             | —             | —           | evidence, outcomes                                      |
| rewards       | Reward records (no reward-for-agreement)      | RewardRecord                                               | —             | —           | producers                                               |
| learning      | Learning process (produces Knowledge)         | LearningEpisode                                            | Learning      | —           | evidence, outcomes, knowledge                           |
| knowledge     | Knowledge items & versions                    | KnowledgeItem, KnowledgeVersion                            | —             | Knowledge   | learning                                                |
| datasets      | Dataset version mgmt                          | DatasetVersion                                             | —             | —           | evidence, outcomes                                      |
| models        | Model version mgmt (inference → Observation)  | ModelVersion                                               | —             | —           | datasets                                                |
| traceability  | End-to-end outcome traceability               | TraceabilityLink                                           | —             | —           | observations, evidence, evaluation, reasoning, outcomes |
| audit         | Audit event recording                         | AuditEvent                                                 | —             | —           | —                                                       |
| conformance   | Idempotency & outbox coordination             | IdempotencyRecord                                          | —             | —           | —                                                       |
| outbox        | Transactional outbox infrastructure           | OutboxEvent                                                | —             | —           | —                                                       |

## AMEF Process Ownership

| Process       | Owner Module  |
| ------------- | ------------- |
| Qualification | qualification |
| Evaluation    | evaluation    |
| Reasoning     | reasoning     |
| Learning      | learning      |

**There are exactly four AMEF processes. No additional processes exist.**

## Foundational Representation Ownership

| Representation | Owner Module |
| -------------- | ------------ |
| Observation    | observations |
| Evidence       | evidence     |
| Estimate       | outcomes     |
| Knowledge      | knowledge    |

**There are exactly four foundational representations. No additional representations exist.**
