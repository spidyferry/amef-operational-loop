# Transparent Operational Loop Reasoning Report

Runner: parkease-thesis-transparent-operational-loop-v2.0.0

This report exposes the complete calculation path from Evidence evaluation to Estimate or Safe Abstention. Scenario pass/fail is secondary; the primary evidence is the recorded calculation and lineage.

## ALN-01 — Aligned S1 — low occupancy

- Scenario: THESIS-ALIGNED
- Reference time: 2026-08-01T08:00:00.000Z
- Expected: ESTIMATE S1
- Actual: ESTIMATE S1

### Evidence evaluation and effective contribution

| Source | State | Age (s) | Freshness | Temporal | Spatial | Reliability | Uncertainty adj. | Potential influence | Dependency adj. | Conflict adj. | Coverage adj. | Effective contribution |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| FIELD | S1 | 7 | 1 | 1 | 1 | 0.9 | 0.95 | 0.855 | 1 | 1 | 1 | 0.855 |
| CV | S1 | 5 | 1 | 1 | 1 | 0.9 | 0.95 | 0.855 | 1 | 1 | 1 | 0.855 |

### Fusion and reasoning

| Metric | S1 | S2 | S3 | S4 |
|---|---:|---:|---:|---:|
| Aggregate support | 1.71 | 0 | 0 | 0 |
| Normalized support | 1 | 0 | 0 | 0 |

- Top state: S1
- Total effective contribution: 1.71
- Information groups: 2
- Support margin: 1
- Normalized entropy: 0

### Evidential sufficiency

| Criterion | Passed | Threshold | Actual | Reason |
|---|---:|---|---|---|
| BASIS_COMPLETE | Yes | true | true | — |
| CAPACITY_AVAILABLE | Yes | true | true | — |
| CURRENT_EVIDENCE | Yes | true | 2 | — |
| EFFECTIVE_INFORMATION_GROUPS | Yes | 2 | 2 | — |
| NORMALIZED_ENTROPY | Yes | 0.7 | 0 | — |
| SUPPORT_MARGIN | Yes | 0.15 | 1 | — |
| TOP_STATE_SUPPORT | Yes | 0.55 | 1 | — |
| TOTAL_EFFECTIVE_CONTRIBUTION | Yes | 0.7 | 1.71 | — |
| UNRESOLVED_INTEGRITY | Yes | true | false | — |
| ZONE_COVERAGE | Yes | 0.8 | 1 | — |

**Outcome:** ESTIMATE S1
**Traceability:** complete

## ALN-02 — Aligned S2 — moderate occupancy

- Scenario: THESIS-ALIGNED
- Reference time: 2026-08-01T08:01:00.000Z
- Expected: ESTIMATE S2
- Actual: ESTIMATE S2

### Evidence evaluation and effective contribution

| Source | State | Age (s) | Freshness | Temporal | Spatial | Reliability | Uncertainty adj. | Potential influence | Dependency adj. | Conflict adj. | Coverage adj. | Effective contribution |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| FIELD | S2 | 8 | 1 | 1 | 1 | 0.9 | 0.95 | 0.855 | 1 | 1 | 1 | 0.855 |
| CV | S2 | 4 | 1 | 1 | 1 | 0.9 | 0.95 | 0.855 | 1 | 1 | 1 | 0.855 |

### Fusion and reasoning

| Metric | S1 | S2 | S3 | S4 |
|---|---:|---:|---:|---:|
| Aggregate support | 0 | 1.71 | 0 | 0 |
| Normalized support | 0 | 1 | 0 | 0 |

- Top state: S2
- Total effective contribution: 1.71
- Information groups: 2
- Support margin: 1
- Normalized entropy: 0

### Evidential sufficiency

| Criterion | Passed | Threshold | Actual | Reason |
|---|---:|---|---|---|
| BASIS_COMPLETE | Yes | true | true | — |
| CAPACITY_AVAILABLE | Yes | true | true | — |
| CURRENT_EVIDENCE | Yes | true | 2 | — |
| EFFECTIVE_INFORMATION_GROUPS | Yes | 2 | 2 | — |
| NORMALIZED_ENTROPY | Yes | 0.7 | 0 | — |
| SUPPORT_MARGIN | Yes | 0.15 | 1 | — |
| TOP_STATE_SUPPORT | Yes | 0.55 | 1 | — |
| TOTAL_EFFECTIVE_CONTRIBUTION | Yes | 0.7 | 1.71 | — |
| UNRESOLVED_INTEGRITY | Yes | true | false | — |
| ZONE_COVERAGE | Yes | 0.8 | 1 | — |

**Outcome:** ESTIMATE S2
**Traceability:** complete

## ALN-03 — Aligned S2 — upper S2 boundary

- Scenario: THESIS-ALIGNED
- Reference time: 2026-08-01T08:02:00.000Z
- Expected: ESTIMATE S2
- Actual: ESTIMATE S2

### Evidence evaluation and effective contribution

| Source | State | Age (s) | Freshness | Temporal | Spatial | Reliability | Uncertainty adj. | Potential influence | Dependency adj. | Conflict adj. | Coverage adj. | Effective contribution |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| FIELD | S2 | 9 | 1 | 1 | 1 | 0.9 | 0.96 | 0.864 | 1 | 1 | 1 | 0.864 |
| CV | S2 | 5 | 1 | 1 | 1 | 0.9 | 0.96 | 0.864 | 1 | 1 | 1 | 0.864 |

### Fusion and reasoning

| Metric | S1 | S2 | S3 | S4 |
|---|---:|---:|---:|---:|
| Aggregate support | 0 | 1.728 | 0 | 0 |
| Normalized support | 0 | 1 | 0 | 0 |

- Top state: S2
- Total effective contribution: 1.728
- Information groups: 2
- Support margin: 1
- Normalized entropy: 0

### Evidential sufficiency

| Criterion | Passed | Threshold | Actual | Reason |
|---|---:|---|---|---|
| BASIS_COMPLETE | Yes | true | true | — |
| CAPACITY_AVAILABLE | Yes | true | true | — |
| CURRENT_EVIDENCE | Yes | true | 2 | — |
| EFFECTIVE_INFORMATION_GROUPS | Yes | 2 | 2 | — |
| NORMALIZED_ENTROPY | Yes | 0.7 | 0 | — |
| SUPPORT_MARGIN | Yes | 0.15 | 1 | — |
| TOP_STATE_SUPPORT | Yes | 0.55 | 1 | — |
| TOTAL_EFFECTIVE_CONTRIBUTION | Yes | 0.7 | 1.728 | — |
| UNRESOLVED_INTEGRITY | Yes | true | false | — |
| ZONE_COVERAGE | Yes | 0.8 | 1 | — |

**Outcome:** ESTIMATE S2
**Traceability:** complete

## ALN-04 — Aligned S3 — almost full

- Scenario: THESIS-ALIGNED
- Reference time: 2026-08-01T08:03:00.000Z
- Expected: ESTIMATE S3
- Actual: ESTIMATE S3

### Evidence evaluation and effective contribution

| Source | State | Age (s) | Freshness | Temporal | Spatial | Reliability | Uncertainty adj. | Potential influence | Dependency adj. | Conflict adj. | Coverage adj. | Effective contribution |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| FIELD | S3 | 9 | 1 | 1 | 1 | 0.9 | 0.94 | 0.846 | 1 | 1 | 1 | 0.846 |
| CV | S3 | 6 | 1 | 1 | 1 | 0.9 | 0.94 | 0.846 | 1 | 1 | 1 | 0.846 |

### Fusion and reasoning

| Metric | S1 | S2 | S3 | S4 |
|---|---:|---:|---:|---:|
| Aggregate support | 0 | 0 | 1.692 | 0 |
| Normalized support | 0 | 0 | 1 | 0 |

- Top state: S3
- Total effective contribution: 1.692
- Information groups: 2
- Support margin: 1
- Normalized entropy: 0

### Evidential sufficiency

| Criterion | Passed | Threshold | Actual | Reason |
|---|---:|---|---|---|
| BASIS_COMPLETE | Yes | true | true | — |
| CAPACITY_AVAILABLE | Yes | true | true | — |
| CURRENT_EVIDENCE | Yes | true | 2 | — |
| EFFECTIVE_INFORMATION_GROUPS | Yes | 2 | 2 | — |
| NORMALIZED_ENTROPY | Yes | 0.7 | 0 | — |
| SUPPORT_MARGIN | Yes | 0.15 | 1 | — |
| TOP_STATE_SUPPORT | Yes | 0.55 | 1 | — |
| TOTAL_EFFECTIVE_CONTRIBUTION | Yes | 0.7 | 1.692 | — |
| UNRESOLVED_INTEGRITY | Yes | true | false | — |
| ZONE_COVERAGE | Yes | 0.8 | 1 | — |

**Outcome:** ESTIMATE S3
**Traceability:** complete

## ALN-05 — Aligned S4 — full capacity

- Scenario: THESIS-ALIGNED
- Reference time: 2026-08-01T08:04:00.000Z
- Expected: ESTIMATE S4
- Actual: ESTIMATE S4

### Evidence evaluation and effective contribution

| Source | State | Age (s) | Freshness | Temporal | Spatial | Reliability | Uncertainty adj. | Potential influence | Dependency adj. | Conflict adj. | Coverage adj. | Effective contribution |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| FIELD | S4 | 8 | 1 | 1 | 1 | 0.9 | 0.97 | 0.873 | 1 | 1 | 1 | 0.873 |
| CV | S4 | 5 | 1 | 1 | 1 | 0.9 | 0.97 | 0.873 | 1 | 1 | 1 | 0.873 |

### Fusion and reasoning

| Metric | S1 | S2 | S3 | S4 |
|---|---:|---:|---:|---:|
| Aggregate support | 0 | 0 | 0 | 1.746 |
| Normalized support | 0 | 0 | 0 | 1 |

- Top state: S4
- Total effective contribution: 1.746
- Information groups: 2
- Support margin: 1
- Normalized entropy: 0

### Evidential sufficiency

| Criterion | Passed | Threshold | Actual | Reason |
|---|---:|---|---|---|
| BASIS_COMPLETE | Yes | true | true | — |
| CAPACITY_AVAILABLE | Yes | true | true | — |
| CURRENT_EVIDENCE | Yes | true | 2 | — |
| EFFECTIVE_INFORMATION_GROUPS | Yes | 2 | 2 | — |
| NORMALIZED_ENTROPY | Yes | 0.7 | 0 | — |
| SUPPORT_MARGIN | Yes | 0.15 | 1 | — |
| TOP_STATE_SUPPORT | Yes | 0.55 | 1 | — |
| TOTAL_EFFECTIVE_CONTRIBUTION | Yes | 0.7 | 1.746 | — |
| UNRESOLVED_INTEGRITY | Yes | true | false | — |
| ZONE_COVERAGE | Yes | 0.8 | 1 | — |

**Outcome:** ESTIMATE S4
**Traceability:** complete

## CON-01 — Adjacent conflict with stronger CV support

- Scenario: THESIS-CONFLICT
- Reference time: 2026-08-01T08:05:00.000Z
- Expected: ESTIMATE S2
- Actual: ESTIMATE S2

### Evidence evaluation and effective contribution

| Source | State | Age (s) | Freshness | Temporal | Spatial | Reliability | Uncertainty adj. | Potential influence | Dependency adj. | Conflict adj. | Coverage adj. | Effective contribution |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| FIELD | S3 | 7 | 1 | 1 | 1 | 0.9 | 0.6 | 0.54 | 1 | 1 | 1 | 0.54 |
| CV | S2 | 5 | 1 | 1 | 1 | 0.9 | 0.95 | 0.855 | 1 | 1 | 1 | 0.855 |

### Fusion and reasoning

| Metric | S1 | S2 | S3 | S4 |
|---|---:|---:|---:|---:|
| Aggregate support | 0 | 0.855 | 0.54 | 0 |
| Normalized support | 0 | 0.612903 | 0.387097 | 0 |

- Top state: S2
- Total effective contribution: 1.395
- Information groups: 2
- Support margin: 0.225806
- Normalized entropy: 0.48145

### Evidential sufficiency

| Criterion | Passed | Threshold | Actual | Reason |
|---|---:|---|---|---|
| BASIS_COMPLETE | Yes | true | true | — |
| CAPACITY_AVAILABLE | Yes | true | true | — |
| CURRENT_EVIDENCE | Yes | true | 2 | — |
| EFFECTIVE_INFORMATION_GROUPS | Yes | 2 | 2 | — |
| NORMALIZED_ENTROPY | Yes | 0.7 | 0.4814502073856634 | — |
| SUPPORT_MARGIN | Yes | 0.15 | 0.2258064516129032 | — |
| TOP_STATE_SUPPORT | Yes | 0.55 | 0.6129032258 | — |
| TOTAL_EFFECTIVE_CONTRIBUTION | Yes | 0.7 | 1.395 | — |
| UNRESOLVED_INTEGRITY | Yes | true | false | — |
| ZONE_COVERAGE | Yes | 0.8 | 1 | — |

**Outcome:** ESTIMATE S2
**Traceability:** complete

## CON-02 — Moderate equal conflict causing Safe Abstention

- Scenario: THESIS-CONFLICT
- Reference time: 2026-08-01T08:06:00.000Z
- Expected: SAFE_ABSTENTION
- Actual: SAFE_ABSTENTION

### Evidence evaluation and effective contribution

| Source | State | Age (s) | Freshness | Temporal | Spatial | Reliability | Uncertainty adj. | Potential influence | Dependency adj. | Conflict adj. | Coverage adj. | Effective contribution |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| FIELD | S3 | 6 | 1 | 1 | 1 | 0.9 | 0.95 | 0.855 | 1 | 0.9 | 1 | 0.7695 |
| CV | S1 | 5 | 1 | 1 | 1 | 0.9 | 0.95 | 0.855 | 1 | 0.9 | 1 | 0.7695 |

### Fusion and reasoning

| Metric | S1 | S2 | S3 | S4 |
|---|---:|---:|---:|---:|
| Aggregate support | 0.7695 | 0 | 0.7695 | 0 |
| Normalized support | 0.5 | 0 | 0.5 | 0 |

- Top state: none
- Total effective contribution: 1.539
- Information groups: 2
- Support margin: 0
- Normalized entropy: 0.5

### Evidential sufficiency

| Criterion | Passed | Threshold | Actual | Reason |
|---|---:|---|---|---|
| BASIS_COMPLETE | Yes | true | true | — |
| CAPACITY_AVAILABLE | Yes | true | true | — |
| CURRENT_EVIDENCE | Yes | true | 2 | — |
| EFFECTIVE_INFORMATION_GROUPS | Yes | 2 | 2 | — |
| NORMALIZED_ENTROPY | Yes | 0.7 | 0.5 | — |
| SUPPORT_MARGIN | No | 0.15 | 0 | INSUFFICIENT_SUPPORT_MARGIN |
| TOP_STATE_SUPPORT | No | 0.55 | 0.5 | INSUFFICIENT_TOP_STATE_SUPPORT |
| TOTAL_EFFECTIVE_CONTRIBUTION | Yes | 0.7 | 1.539 | — |
| UNRESOLVED_INTEGRITY | Yes | true | false | — |
| ZONE_COVERAGE | Yes | 0.8 | 1 | — |

**Outcome:** SAFE_ABSTENTION (Unavailable)
**Reason codes:** INSUFFICIENT_TOP_STATE_SUPPORT, INSUFFICIENT_SUPPORT_MARGIN
**Traceability:** complete

## CON-03 — Severe equal conflict causing Safe Abstention

- Scenario: THESIS-CONFLICT
- Reference time: 2026-08-01T08:07:00.000Z
- Expected: SAFE_ABSTENTION
- Actual: SAFE_ABSTENTION

### Evidence evaluation and effective contribution

| Source | State | Age (s) | Freshness | Temporal | Spatial | Reliability | Uncertainty adj. | Potential influence | Dependency adj. | Conflict adj. | Coverage adj. | Effective contribution |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| FIELD | S4 | 7 | 1 | 1 | 1 | 0.9 | 0.95 | 0.855 | 1 | 0.75 | 1 | 0.64125 |
| CV | S1 | 4 | 1 | 1 | 1 | 0.9 | 0.95 | 0.855 | 1 | 0.75 | 1 | 0.64125 |

### Fusion and reasoning

| Metric | S1 | S2 | S3 | S4 |
|---|---:|---:|---:|---:|
| Aggregate support | 0.64125 | 0 | 0 | 0.64125 |
| Normalized support | 0.5 | 0 | 0 | 0.5 |

- Top state: none
- Total effective contribution: 1.2825
- Information groups: 2
- Support margin: 0
- Normalized entropy: 0.5

### Evidential sufficiency

| Criterion | Passed | Threshold | Actual | Reason |
|---|---:|---|---|---|
| BASIS_COMPLETE | Yes | true | true | — |
| CAPACITY_AVAILABLE | Yes | true | true | — |
| CURRENT_EVIDENCE | Yes | true | 2 | — |
| EFFECTIVE_INFORMATION_GROUPS | Yes | 2 | 2 | — |
| NORMALIZED_ENTROPY | Yes | 0.7 | 0.5 | — |
| SUPPORT_MARGIN | No | 0.15 | 0 | INSUFFICIENT_SUPPORT_MARGIN |
| TOP_STATE_SUPPORT | No | 0.55 | 0.5 | INSUFFICIENT_TOP_STATE_SUPPORT |
| TOTAL_EFFECTIVE_CONTRIBUTION | Yes | 0.7 | 1.2825 | — |
| UNRESOLVED_INTEGRITY | Yes | true | false | — |
| ZONE_COVERAGE | Yes | 0.8 | 1 | — |

**Outcome:** SAFE_ABSTENTION (Unavailable)
**Reason codes:** INSUFFICIENT_TOP_STATE_SUPPORT, INSUFFICIENT_SUPPORT_MARGIN
**Traceability:** complete

## CON-04 — Adjacent conflict with stronger field support

- Scenario: THESIS-CONFLICT
- Reference time: 2026-08-01T08:08:00.000Z
- Expected: ESTIMATE S4
- Actual: ESTIMATE S4

### Evidence evaluation and effective contribution

| Source | State | Age (s) | Freshness | Temporal | Spatial | Reliability | Uncertainty adj. | Potential influence | Dependency adj. | Conflict adj. | Coverage adj. | Effective contribution |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| FIELD | S4 | 6 | 1 | 1 | 1 | 0.9 | 0.95 | 0.855 | 1 | 1 | 1 | 0.855 |
| CV | S3 | 5 | 1 | 1 | 1 | 0.9 | 0.45 | 0.405 | 1 | 1 | 1 | 0.405 |

### Fusion and reasoning

| Metric | S1 | S2 | S3 | S4 |
|---|---:|---:|---:|---:|
| Aggregate support | 0 | 0 | 0.405 | 0.855 |
| Normalized support | 0 | 0 | 0.321429 | 0.678571 |

- Top state: S4
- Total effective contribution: 1.26
- Information groups: 2
- Support margin: 0.357143
- Normalized entropy: 0.452964

### Evidential sufficiency

| Criterion | Passed | Threshold | Actual | Reason |
|---|---:|---|---|---|
| BASIS_COMPLETE | Yes | true | true | — |
| CAPACITY_AVAILABLE | Yes | true | true | — |
| CURRENT_EVIDENCE | Yes | true | 2 | — |
| EFFECTIVE_INFORMATION_GROUPS | Yes | 2 | 2 | — |
| NORMALIZED_ENTROPY | Yes | 0.7 | 0.4529641080214997 | — |
| SUPPORT_MARGIN | Yes | 0.15 | 0.3571428571428572 | — |
| TOP_STATE_SUPPORT | Yes | 0.55 | 0.6785714286 | — |
| TOTAL_EFFECTIVE_CONTRIBUTION | Yes | 0.7 | 1.26 | — |
| UNRESOLVED_INTEGRITY | Yes | true | false | — |
| ZONE_COVERAGE | Yes | 0.8 | 1 | — |

**Outcome:** ESTIMATE S4
**Traceability:** complete

## CON-05 — Prospective episode after Knowledge activation

- Scenario: THESIS-CONFLICT
- Reference time: 2026-08-01T08:09:00.000Z
- Expected: ESTIMATE S2
- Actual: ESTIMATE S2

### Evidence evaluation and effective contribution

| Source | State | Age (s) | Freshness | Temporal | Spatial | Reliability | Uncertainty adj. | Potential influence | Dependency adj. | Conflict adj. | Coverage adj. | Effective contribution |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| FIELD | S4 | 7 | 1 | 1 | 1 | 0.9 | 0.35 | 0.315 | 1 | 0.9 | 1 | 0.2835 |
| CV | S2 | 5 | 1 | 1 | 1 | 0.9 | 0.95 | 0.855 | 1 | 0.9 | 1 | 0.7695 |

### Fusion and reasoning

| Metric | S1 | S2 | S3 | S4 |
|---|---:|---:|---:|---:|
| Aggregate support | 0 | 0.7695 | 0 | 0.2835 |
| Normalized support | 0 | 0.730769 | 0 | 0.269231 |

- Top state: S2
- Total effective contribution: 1.053
- Information groups: 2
- Support margin: 0.461538
- Normalized entropy: 0.420179

### Evidential sufficiency

| Criterion | Passed | Threshold | Actual | Reason |
|---|---:|---|---|---|
| BASIS_COMPLETE | Yes | true | true | — |
| CAPACITY_AVAILABLE | Yes | true | true | — |
| CURRENT_EVIDENCE | Yes | true | 2 | — |
| EFFECTIVE_INFORMATION_GROUPS | Yes | 2 | 2 | — |
| NORMALIZED_ENTROPY | Yes | 0.7 | 0.4201793358045586 | — |
| SUPPORT_MARGIN | Yes | 0.15 | 0.4615384615384615 | — |
| TOP_STATE_SUPPORT | Yes | 0.55 | 0.7307692308 | — |
| TOTAL_EFFECTIVE_CONTRIBUTION | Yes | 0.7 | 1.053 | — |
| UNRESOLVED_INTEGRITY | Yes | true | false | — |
| ZONE_COVERAGE | Yes | 0.8 | 1 | — |

**Outcome:** ESTIMATE S2
**Traceability:** complete

## TMP-01 — Fresh CV outweighs stale field Observation

- Scenario: THESIS-TEMPORAL
- Reference time: 2026-08-01T08:10:00.000Z
- Expected: ESTIMATE S2
- Actual: ESTIMATE S2

### Evidence evaluation and effective contribution

| Source | State | Age (s) | Freshness | Temporal | Spatial | Reliability | Uncertainty adj. | Potential influence | Dependency adj. | Conflict adj. | Coverage adj. | Effective contribution |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| FIELD | S3 | 180 | 0 | 0 | 1 | 0.9 | 0.95 | 0 | 1 | 1 | 1 | 0 |
| CV | S2 | 5 | 1 | 1 | 1 | 0.9 | 0.95 | 0.855 | 1 | 1 | 1 | 0.855 |

### Fusion and reasoning

| Metric | S1 | S2 | S3 | S4 |
|---|---:|---:|---:|---:|
| Aggregate support | 0 | 0.855 | 0 | 0 |
| Normalized support | 0 | 1 | 0 | 0 |

- Top state: S2
- Total effective contribution: 0.855
- Information groups: 2
- Support margin: 1
- Normalized entropy: 0

### Evidential sufficiency

| Criterion | Passed | Threshold | Actual | Reason |
|---|---:|---|---|---|
| BASIS_COMPLETE | Yes | true | true | — |
| CAPACITY_AVAILABLE | Yes | true | true | — |
| CURRENT_EVIDENCE | Yes | true | 2 | — |
| EFFECTIVE_INFORMATION_GROUPS | Yes | 2 | 2 | — |
| NORMALIZED_ENTROPY | Yes | 0.7 | 0 | — |
| SUPPORT_MARGIN | Yes | 0.15 | 1 | — |
| TOP_STATE_SUPPORT | Yes | 0.55 | 1 | — |
| TOTAL_EFFECTIVE_CONTRIBUTION | Yes | 0.7 | 0.855 | — |
| UNRESOLVED_INTEGRITY | Yes | true | false | — |
| ZONE_COVERAGE | Yes | 0.8 | 1 | — |

**Outcome:** ESTIMATE S2
**Traceability:** complete

## TMP-02 — Fresh field Observation outweighs stale CV

- Scenario: THESIS-TEMPORAL
- Reference time: 2026-08-01T08:11:00.000Z
- Expected: ESTIMATE S2
- Actual: ESTIMATE S2

### Evidence evaluation and effective contribution

| Source | State | Age (s) | Freshness | Temporal | Spatial | Reliability | Uncertainty adj. | Potential influence | Dependency adj. | Conflict adj. | Coverage adj. | Effective contribution |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| CV | S1 | 180 | 0 | 0 | 1 | 0.9 | 0.95 | 0 | 1 | 1 | 1 | 0 |
| FIELD | S2 | 5 | 1 | 1 | 1 | 0.9 | 0.95 | 0.855 | 1 | 1 | 1 | 0.855 |

### Fusion and reasoning

| Metric | S1 | S2 | S3 | S4 |
|---|---:|---:|---:|---:|
| Aggregate support | 0 | 0.855 | 0 | 0 |
| Normalized support | 0 | 1 | 0 | 0 |

- Top state: S2
- Total effective contribution: 0.855
- Information groups: 2
- Support margin: 1
- Normalized entropy: 0

### Evidential sufficiency

| Criterion | Passed | Threshold | Actual | Reason |
|---|---:|---|---|---|
| BASIS_COMPLETE | Yes | true | true | — |
| CAPACITY_AVAILABLE | Yes | true | true | — |
| CURRENT_EVIDENCE | Yes | true | 2 | — |
| EFFECTIVE_INFORMATION_GROUPS | Yes | 2 | 2 | — |
| NORMALIZED_ENTROPY | Yes | 0.7 | 0 | — |
| SUPPORT_MARGIN | Yes | 0.15 | 1 | — |
| TOP_STATE_SUPPORT | Yes | 0.55 | 1 | — |
| TOTAL_EFFECTIVE_CONTRIBUTION | Yes | 0.7 | 0.855 | — |
| UNRESOLVED_INTEGRITY | Yes | true | false | — |
| ZONE_COVERAGE | Yes | 0.8 | 1 | — |

**Outcome:** ESTIMATE S2
**Traceability:** complete

## TMP-03 — All Evidence stale

- Scenario: THESIS-TEMPORAL
- Reference time: 2026-08-01T08:12:00.000Z
- Expected: SAFE_ABSTENTION
- Actual: SAFE_ABSTENTION

### Evidence evaluation and effective contribution

| Source | State | Age (s) | Freshness | Temporal | Spatial | Reliability | Uncertainty adj. | Potential influence | Dependency adj. | Conflict adj. | Coverage adj. | Effective contribution |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| FIELD | S3 | 190 | 0 | 0 | 1 | 0.9 | 0.95 | 0 | 1 | 1 | 1 | 0 |
| CV | S2 | 180 | 0 | 0 | 1 | 0.9 | 0.95 | 0 | 1 | 1 | 1 | 0 |

### Fusion and reasoning

| Metric | S1 | S2 | S3 | S4 |
|---|---:|---:|---:|---:|
| Aggregate support | 0 | 0 | 0 | 0 |
| Normalized support | — | — | — | — |

- Top state: none
- Total effective contribution: 0
- Information groups: 2
- Support margin: —
- Normalized entropy: —

### Evidential sufficiency

| Criterion | Passed | Threshold | Actual | Reason |
|---|---:|---|---|---|
| BASIS_COMPLETE | Yes | true | true | — |
| CAPACITY_AVAILABLE | Yes | true | true | — |
| CURRENT_EVIDENCE | Yes | true | 2 | — |
| EFFECTIVE_INFORMATION_GROUPS | Yes | 2 | 2 | — |
| NORMALIZED_ENTROPY | No | 0.7 | null | NORMALIZED_SUPPORT_UNDEFINED |
| SUPPORT_MARGIN | No | 0.15 | null | INSUFFICIENT_SUPPORT_MARGIN |
| TOP_STATE_SUPPORT | No | 0.55 | null | INSUFFICIENT_TOP_STATE_SUPPORT |
| TOTAL_EFFECTIVE_CONTRIBUTION | No | 0.7 | 0 | INSUFFICIENT_TOTAL_EFFECTIVE_CONTRIBUTION |
| UNRESOLVED_INTEGRITY | Yes | true | false | — |
| ZONE_COVERAGE | Yes | 0.8 | 1 | — |

**Outcome:** SAFE_ABSTENTION (Unavailable)
**Reason codes:** INSUFFICIENT_TOTAL_EFFECTIVE_CONTRIBUTION, INSUFFICIENT_TOP_STATE_SUPPORT, INSUFFICIENT_SUPPORT_MARGIN, NORMALIZED_SUPPORT_UNDEFINED
**Traceability:** complete

## TMP-04 — Near-horizon CV has reduced contribution

- Scenario: THESIS-TEMPORAL
- Reference time: 2026-08-01T08:13:00.000Z
- Expected: ESTIMATE S3
- Actual: ESTIMATE S3

### Evidence evaluation and effective contribution

| Source | State | Age (s) | Freshness | Temporal | Spatial | Reliability | Uncertainty adj. | Potential influence | Dependency adj. | Conflict adj. | Coverage adj. | Effective contribution |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| CV | S2 | 110 | 0.090909 | 1 | 1 | 0.9 | 0.9 | 0.073636 | 1 | 1 | 1 | 0.073636 |
| FIELD | S3 | 5 | 1 | 1 | 1 | 0.9 | 0.95 | 0.855 | 1 | 1 | 1 | 0.855 |

### Fusion and reasoning

| Metric | S1 | S2 | S3 | S4 |
|---|---:|---:|---:|---:|
| Aggregate support | 0 | 0.073636 | 0.855 | 0 |
| Normalized support | 0 | 0.079295 | 0.920705 | 0 |

- Top state: S3
- Total effective contribution: 0.928636
- Information groups: 2
- Support margin: 0.84141
- Normalized entropy: 0.199845

### Evidential sufficiency

| Criterion | Passed | Threshold | Actual | Reason |
|---|---:|---|---|---|
| BASIS_COMPLETE | Yes | true | true | — |
| CAPACITY_AVAILABLE | Yes | true | true | — |
| CURRENT_EVIDENCE | Yes | true | 2 | — |
| EFFECTIVE_INFORMATION_GROUPS | Yes | 2 | 2 | — |
| NORMALIZED_ENTROPY | Yes | 0.7 | 0.1998454337768301 | — |
| SUPPORT_MARGIN | Yes | 0.15 | 0.8414096195238523 | — |
| TOP_STATE_SUPPORT | Yes | 0.55 | 0.9207048098 | — |
| TOTAL_EFFECTIVE_CONTRIBUTION | Yes | 0.7 | 0.9286364 | — |
| UNRESOLVED_INTEGRITY | Yes | true | false | — |
| ZONE_COVERAGE | Yes | 0.8 | 1 | — |

**Outcome:** ESTIMATE S3
**Traceability:** complete

## TMP-05 — Fresh full-state CV outweighs stale field report

- Scenario: THESIS-TEMPORAL
- Reference time: 2026-08-01T08:14:00.000Z
- Expected: ESTIMATE S4
- Actual: ESTIMATE S4

### Evidence evaluation and effective contribution

| Source | State | Age (s) | Freshness | Temporal | Spatial | Reliability | Uncertainty adj. | Potential influence | Dependency adj. | Conflict adj. | Coverage adj. | Effective contribution |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| FIELD | S2 | 180 | 0 | 0 | 1 | 0.9 | 0.92 | 0 | 1 | 0.9 | 1 | 0 |
| CV | S4 | 5 | 1 | 1 | 1 | 0.9 | 0.96 | 0.864 | 1 | 0.9 | 1 | 0.7776 |

### Fusion and reasoning

| Metric | S1 | S2 | S3 | S4 |
|---|---:|---:|---:|---:|
| Aggregate support | 0 | 0 | 0 | 0.7776 |
| Normalized support | 0 | 0 | 0 | 1 |

- Top state: S4
- Total effective contribution: 0.7776
- Information groups: 2
- Support margin: 1
- Normalized entropy: 0

### Evidential sufficiency

| Criterion | Passed | Threshold | Actual | Reason |
|---|---:|---|---|---|
| BASIS_COMPLETE | Yes | true | true | — |
| CAPACITY_AVAILABLE | Yes | true | true | — |
| CURRENT_EVIDENCE | Yes | true | 2 | — |
| EFFECTIVE_INFORMATION_GROUPS | Yes | 2 | 2 | — |
| NORMALIZED_ENTROPY | Yes | 0.7 | 0 | — |
| SUPPORT_MARGIN | Yes | 0.15 | 1 | — |
| TOP_STATE_SUPPORT | Yes | 0.55 | 1 | — |
| TOTAL_EFFECTIVE_CONTRIBUTION | Yes | 0.7 | 0.7776 | — |
| UNRESOLVED_INTEGRITY | Yes | true | false | — |
| ZONE_COVERAGE | Yes | 0.8 | 1 | — |

**Outcome:** ESTIMATE S4
**Traceability:** complete

## ABS-01 — No Observation in the episode

- Scenario: THESIS-INSUFFICIENT
- Reference time: 2026-08-01T08:15:00.000Z
- Expected: SAFE_ABSTENTION
- Actual: SAFE_ABSTENTION

### Evidence evaluation and effective contribution

| Source | State | Age (s) | Freshness | Temporal | Spatial | Reliability | Uncertainty adj. | Potential influence | Dependency adj. | Conflict adj. | Coverage adj. | Effective contribution |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| — | — | — | — | — | — | — | — | — | — | — | — | — |

### Fusion and reasoning

| Metric | S1 | S2 | S3 | S4 |
|---|---:|---:|---:|---:|
| Aggregate support | 0 | 0 | 0 | 0 |
| Normalized support | — | — | — | — |

- Top state: none
- Total effective contribution: 0
- Information groups: 0
- Support margin: —
- Normalized entropy: —

### Evidential sufficiency

| Criterion | Passed | Threshold | Actual | Reason |
|---|---:|---|---|---|
| BASIS_COMPLETE | Yes | true | true | — |
| CAPACITY_AVAILABLE | Yes | true | true | — |
| CURRENT_EVIDENCE | No | true | 0 | NO_CURRENT_EVIDENCE |
| EFFECTIVE_INFORMATION_GROUPS | No | 2 | 0 | INSUFFICIENT_INDEPENDENT_GROUPS |
| NORMALIZED_ENTROPY | No | 0.7 | null | NORMALIZED_SUPPORT_UNDEFINED |
| SUPPORT_MARGIN | No | 0.15 | null | INSUFFICIENT_SUPPORT_MARGIN |
| TOP_STATE_SUPPORT | No | 0.55 | null | INSUFFICIENT_TOP_STATE_SUPPORT |
| TOTAL_EFFECTIVE_CONTRIBUTION | No | 0.7 | 0 | INSUFFICIENT_TOTAL_EFFECTIVE_CONTRIBUTION |
| UNRESOLVED_INTEGRITY | Yes | true | false | — |
| ZONE_COVERAGE | No | 0.8 | 0 | INADEQUATE_ZONE_COVERAGE |

**Outcome:** SAFE_ABSTENTION (Unavailable)
**Reason codes:** NO_CURRENT_EVIDENCE, INSUFFICIENT_TOTAL_EFFECTIVE_CONTRIBUTION, INSUFFICIENT_INDEPENDENT_GROUPS, INSUFFICIENT_TOP_STATE_SUPPORT, INSUFFICIENT_SUPPORT_MARGIN, NORMALIZED_SUPPORT_UNDEFINED, INADEQUATE_ZONE_COVERAGE
**Traceability:** complete

## ABS-02 — Observation missing a resolvable target

- Scenario: THESIS-INSUFFICIENT
- Reference time: 2026-08-01T08:16:00.000Z
- Expected: SAFE_ABSTENTION
- Actual: SAFE_ABSTENTION

### Evidence evaluation and effective contribution

| Source | State | Age (s) | Freshness | Temporal | Spatial | Reliability | Uncertainty adj. | Potential influence | Dependency adj. | Conflict adj. | Coverage adj. | Effective contribution |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| — | — | — | — | — | — | — | — | — | — | — | — | — |

### Fusion and reasoning

| Metric | S1 | S2 | S3 | S4 |
|---|---:|---:|---:|---:|
| Aggregate support | 0 | 0 | 0 | 0 |
| Normalized support | — | — | — | — |

- Top state: none
- Total effective contribution: 0
- Information groups: 0
- Support margin: —
- Normalized entropy: —

### Evidential sufficiency

| Criterion | Passed | Threshold | Actual | Reason |
|---|---:|---|---|---|
| BASIS_COMPLETE | Yes | true | true | — |
| CAPACITY_AVAILABLE | Yes | true | true | — |
| CURRENT_EVIDENCE | No | true | 0 | NO_CURRENT_EVIDENCE |
| EFFECTIVE_INFORMATION_GROUPS | No | 2 | 0 | INSUFFICIENT_INDEPENDENT_GROUPS |
| NORMALIZED_ENTROPY | No | 0.7 | null | NORMALIZED_SUPPORT_UNDEFINED |
| SUPPORT_MARGIN | No | 0.15 | null | INSUFFICIENT_SUPPORT_MARGIN |
| TOP_STATE_SUPPORT | No | 0.55 | null | INSUFFICIENT_TOP_STATE_SUPPORT |
| TOTAL_EFFECTIVE_CONTRIBUTION | No | 0.7 | 0 | INSUFFICIENT_TOTAL_EFFECTIVE_CONTRIBUTION |
| UNRESOLVED_INTEGRITY | Yes | true | false | — |
| ZONE_COVERAGE | No | 0.8 | 0 | INADEQUATE_ZONE_COVERAGE |

**Outcome:** SAFE_ABSTENTION (Unavailable)
**Reason codes:** NO_CURRENT_EVIDENCE, INSUFFICIENT_TOTAL_EFFECTIVE_CONTRIBUTION, INSUFFICIENT_INDEPENDENT_GROUPS, INSUFFICIENT_TOP_STATE_SUPPORT, INSUFFICIENT_SUPPORT_MARGIN, NORMALIZED_SUPPORT_UNDEFINED, INADEQUATE_ZONE_COVERAGE
**Traceability:** complete

## ABS-03 — Unsupported count unit prevents Evidence establishment

- Scenario: THESIS-INSUFFICIENT
- Reference time: 2026-08-01T08:17:00.000Z
- Expected: SAFE_ABSTENTION
- Actual: SAFE_ABSTENTION

### Evidence evaluation and effective contribution

| Source | State | Age (s) | Freshness | Temporal | Spatial | Reliability | Uncertainty adj. | Potential influence | Dependency adj. | Conflict adj. | Coverage adj. | Effective contribution |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| — | — | — | — | — | — | — | — | — | — | — | — | — |

### Fusion and reasoning

| Metric | S1 | S2 | S3 | S4 |
|---|---:|---:|---:|---:|
| Aggregate support | 0 | 0 | 0 | 0 |
| Normalized support | — | — | — | — |

- Top state: none
- Total effective contribution: 0
- Information groups: 0
- Support margin: —
- Normalized entropy: —

### Evidential sufficiency

| Criterion | Passed | Threshold | Actual | Reason |
|---|---:|---|---|---|
| BASIS_COMPLETE | Yes | true | true | — |
| CAPACITY_AVAILABLE | Yes | true | true | — |
| CURRENT_EVIDENCE | No | true | 0 | NO_CURRENT_EVIDENCE |
| EFFECTIVE_INFORMATION_GROUPS | No | 2 | 0 | INSUFFICIENT_INDEPENDENT_GROUPS |
| NORMALIZED_ENTROPY | No | 0.7 | null | NORMALIZED_SUPPORT_UNDEFINED |
| SUPPORT_MARGIN | No | 0.15 | null | INSUFFICIENT_SUPPORT_MARGIN |
| TOP_STATE_SUPPORT | No | 0.55 | null | INSUFFICIENT_TOP_STATE_SUPPORT |
| TOTAL_EFFECTIVE_CONTRIBUTION | No | 0.7 | 0 | INSUFFICIENT_TOTAL_EFFECTIVE_CONTRIBUTION |
| UNRESOLVED_INTEGRITY | Yes | true | false | — |
| ZONE_COVERAGE | No | 0.8 | 0 | INADEQUATE_ZONE_COVERAGE |

**Outcome:** SAFE_ABSTENTION (Unavailable)
**Reason codes:** NO_CURRENT_EVIDENCE, INSUFFICIENT_TOTAL_EFFECTIVE_CONTRIBUTION, INSUFFICIENT_INDEPENDENT_GROUPS, INSUFFICIENT_TOP_STATE_SUPPORT, INSUFFICIENT_SUPPORT_MARGIN, NORMALIZED_SUPPORT_UNDEFINED, INADEQUATE_ZONE_COVERAGE
**Traceability:** complete

## ABS-04 — Single crowd/field Evidence cannot use fallback

- Scenario: THESIS-INSUFFICIENT
- Reference time: 2026-08-01T08:18:00.000Z
- Expected: SAFE_ABSTENTION
- Actual: SAFE_ABSTENTION

### Evidence evaluation and effective contribution

| Source | State | Age (s) | Freshness | Temporal | Spatial | Reliability | Uncertainty adj. | Potential influence | Dependency adj. | Conflict adj. | Coverage adj. | Effective contribution |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| FIELD | S2 | 5 | 1 | 1 | 1 | 0.9 | 0.95 | 0.855 | 1 | 1 | 1 | 0.855 |

### Fusion and reasoning

| Metric | S1 | S2 | S3 | S4 |
|---|---:|---:|---:|---:|
| Aggregate support | 0 | 0.855 | 0 | 0 |
| Normalized support | 0 | 1 | 0 | 0 |

- Top state: S2
- Total effective contribution: 0.855
- Information groups: 1
- Support margin: 1
- Normalized entropy: 0

### Evidential sufficiency

| Criterion | Passed | Threshold | Actual | Reason |
|---|---:|---|---|---|
| BASIS_COMPLETE | Yes | true | true | — |
| CAPACITY_AVAILABLE | Yes | true | true | — |
| CURRENT_EVIDENCE | Yes | true | 1 | — |
| EFFECTIVE_INFORMATION_GROUPS | No | 2 | 1 | INSUFFICIENT_INDEPENDENT_GROUPS |
| NORMALIZED_ENTROPY | Yes | 0.7 | 0 | — |
| SUPPORT_MARGIN | Yes | 0.15 | 1 | — |
| TOP_STATE_SUPPORT | Yes | 0.55 | 1 | — |
| TOTAL_EFFECTIVE_CONTRIBUTION | Yes | 0.7 | 0.855 | — |
| UNRESOLVED_INTEGRITY | Yes | true | false | — |
| ZONE_COVERAGE | Yes | 0.8 | 1 | — |

**Outcome:** SAFE_ABSTENTION (Unavailable)
**Reason codes:** INSUFFICIENT_INDEPENDENT_GROUPS, SINGLE_SOURCE_FALLBACK_NOT_PERMITTED
**Traceability:** complete

## ABS-05 — Single CV Evidence exceeds fallback maximum age

- Scenario: THESIS-INSUFFICIENT
- Reference time: 2026-08-01T08:19:00.000Z
- Expected: SAFE_ABSTENTION
- Actual: SAFE_ABSTENTION

### Evidence evaluation and effective contribution

| Source | State | Age (s) | Freshness | Temporal | Spatial | Reliability | Uncertainty adj. | Potential influence | Dependency adj. | Conflict adj. | Coverage adj. | Effective contribution |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| CV | S3 | 30 | 0.818182 | 1 | 1 | 0.9 | 0.95 | 0.699546 | 1 | 1 | 1 | 0.699546 |

### Fusion and reasoning

| Metric | S1 | S2 | S3 | S4 |
|---|---:|---:|---:|---:|
| Aggregate support | 0 | 0 | 0.699546 | 0 |
| Normalized support | 0 | 0 | 1 | 0 |

- Top state: S3
- Total effective contribution: 0.699546
- Information groups: 1
- Support margin: 1
- Normalized entropy: 0

### Evidential sufficiency

| Criterion | Passed | Threshold | Actual | Reason |
|---|---:|---|---|---|
| BASIS_COMPLETE | Yes | true | true | — |
| CAPACITY_AVAILABLE | Yes | true | true | — |
| CURRENT_EVIDENCE | Yes | true | 1 | — |
| EFFECTIVE_INFORMATION_GROUPS | No | 2 | 1 | INSUFFICIENT_INDEPENDENT_GROUPS |
| NORMALIZED_ENTROPY | Yes | 0.7 | 0 | — |
| SUPPORT_MARGIN | Yes | 0.15 | 1 | — |
| TOP_STATE_SUPPORT | Yes | 0.55 | 1 | — |
| TOTAL_EFFECTIVE_CONTRIBUTION | No | 0.7 | 0.6995455 | INSUFFICIENT_TOTAL_EFFECTIVE_CONTRIBUTION |
| UNRESOLVED_INTEGRITY | Yes | true | false | — |
| ZONE_COVERAGE | Yes | 0.8 | 1 | — |

**Outcome:** SAFE_ABSTENTION (Unavailable)
**Reason codes:** INSUFFICIENT_TOTAL_EFFECTIVE_CONTRIBUTION, INSUFFICIENT_INDEPENDENT_GROUPS, SINGLE_SOURCE_REQUIREMENTS_NOT_MET
**Traceability:** complete
