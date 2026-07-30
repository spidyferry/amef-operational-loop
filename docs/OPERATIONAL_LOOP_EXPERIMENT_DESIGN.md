# ParkEase Transparent Operational Loop Experiment v2

## Objective

The experiment demonstrates, for one Parking Zone and one frozen configuration, how heterogeneous Observation records become Evidence, receive contextual evaluation values, contribute to fusion, and produce either a Substantive Estimate or Safe Abstention.

The primary proof is not the number of passing episodes. The primary proof is the reconstructable calculation path:

Observation → Qualification → Evidence → Evaluation → Relation Analysis → Effective Contribution → State Support → Entropy/Margin → Evidential Sufficiency → Outcome.

Learning Loop and longitudinal performance improvement are not evaluated in this milestone.

## Experimental unit

One episode represents one controlled fusion/reasoning window for one Parking Zone. Each episode contains zero or more operational Evidence items from CV and direct field observers. VALIDATOR fixtures, where present, are not included in the operational Evidence basis.

## Scenario classes

| Code | Purpose | Observable behavior |
|---|---|---|
| THESIS-ALIGNED | Sources support the same state | Concentrated support, low entropy, high margin, Estimate |
| THESIS-CONFLICT | Sources support different states | Weight-sensitive dominance or Safe Abstention when support is unresolved |
| THESIS-TEMPORAL | Evidence has different ages | Freshness and temporal relevance reduce stale contribution |
| THESIS-INSUFFICIENT | Evidence basis is absent or inadequate | Sufficiency fails and Safe Abstention is produced |

## Values recorded per Evidence

- source, producer, reported Candidate State, represented time, and age;
- Freshness, temporal relevance, spatial relevance, contextual reliability, and uncertainty adjustment;
- Potential Influence;
- dependency, redundancy, conflict, and coverage adjustments;
- final Effective Contribution;
- Observation, Qualification, Evidence, Evaluation, and Producer identifiers.

## Values recorded per episode

- aggregate and normalized support for S1–S4;
- total Effective Contribution and information-group count;
- top state, support margin, and normalized entropy;
- every sufficiency criterion, threshold, actual value, and pass/fail status;
- Estimate or Safe Abstention, reason codes, and traceability chain.

## Output files

- `evidence-evaluation-calculations.csv`: one row per operational Evidence item.
- `episode-fusion-reasoning-results.csv`: one row per episode.
- `operational-loop-reasoning-report.md`: human-readable calculation report for every episode.
- `scenario-run-results.json`: complete machine-readable evidence.
- `traceability-audit.csv`: lineage completeness audit.
