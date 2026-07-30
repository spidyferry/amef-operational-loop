# ParkEase Operational Loop Method and Formula Registry

This document describes the calculation fields exported by the research runner. The frozen runtime configuration remains the authoritative source for threshold values.

## 1. Evaluation factors

For Evidence item *i*, the Evaluation layer records:

- `freshnessValue` (Fᵢ)
- `temporalRelevance` (Tᵢ)
- `spatialRelevance` (Sᵢ)
- `contextualReliability` (Rᵢ)
- `uncertaintyAdjustment` (Uᵢ)

The implementation stores the resulting `potentialInfluence` (PIᵢ). The report exports both the component values and PIᵢ so the calculation can be audited against the frozen method/configuration version.

Conceptually:

PIᵢ = Fᵢ × Tᵢ × Sᵢ × Rᵢ × Uᵢ

`uncertaintyAdjustment` is already the usable factor after uncertainty treatment; it is not subtracted a second time by the report generator.

## 2. Effective contribution

For each Evidence item:

ECᵢ = PIᵢ × Dᵢ × Redᵢ × Cᵢ × Covᵢ

where:

- Dᵢ = dependency adjustment;
- Redᵢ = redundancy adjustment;
- Cᵢ = conflict adjustment;
- Covᵢ = coverage adjustment.

The runner exports every factor and the persisted `effectiveContribution` value. It does not recalculate or replace the runtime result.

## 3. State support

Each Evidence item has a support vector Vᵢ,k for Candidate State k ∈ {S1,S2,S3,S4}.

Aₖ = Σᵢ ECᵢ × Vᵢ,k

The persisted values are exported as aggregate support S1–S4.

## 4. Normalized support

When total support is greater than zero:

pₖ = Aₖ / Σⱼ Aⱼ

## 5. Support margin

M = p_top − p_second

A low margin indicates that the leading state is not sufficiently separated from the next state.

## 6. Normalized entropy

H = −Σₖ pₖ ln(pₖ) / ln(4)

The value is normalized to the range 0–1 for four Candidate States. Lower values indicate concentrated support; higher values indicate dispersed support.

## 7. Evidential sufficiency

The Sufficiency service evaluates the frozen criteria and records, for every criterion:

- criterion code;
- threshold;
- actual value;
- pass/fail;
- hard-fail marker;
- reason code.

A Substantive Estimate is permitted only when the configured sufficiency requirements pass. Otherwise the operational outcome is Safe Abstention, presented in ParkEase as `Unavailable`, never as S5.

## 8. Important interpretation rule

Scenario `Pass` means the actual runtime behavior matched the pre-registered expectation. It is not an accuracy measurement against Ground Truth. The detailed evaluation, fusion, sufficiency, and traceability records are the evidence used to explain why the outcome occurred.
