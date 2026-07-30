# Evidential Sufficiency Engine

Prompt 14 evaluates sufficiency only inside a frozen Reasoning Episode. It creates an immutable `SufficiencyResult`; it does not create an Estimate or Safe Abstention.

Outcomes are exactly `SUFFICIENT`, `INSUFFICIENT`, and `SUFFICIENCY_TECHNICAL_FAILURE`. Missing required configuration is technical failure, not semantic insufficiency. Criteria retain threshold, actual value, pass/fail, reason, and frozen Configuration Bundle lineage.

Initial multi-source criteria are total Effective Contribution >= 0.70, at least two effective information groups, top-state support >= 0.55, margin >= 0.15, normalized entropy strictly below 0.70, adequate coverage, no blocking integrity issue, required Capacity available, and defined normalized support.
