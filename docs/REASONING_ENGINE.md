# Reasoning Engine

Prompt 13 implements AMEF Reasoning up to `ASSESSING_SUFFICIENCY`. An episode freezes a Configuration Bundle and episode-specific Current Evidence basis before calculating support. It does not create an Estimate or Safe Abstention.

Lifecycle: `PENDING` → `ASSEMBLING_BASIS` → `BASIS_FROZEN` → `EVALUATING_CONTRIBUTIONS` → `ASSESSING_SUFFICIENCY`. Completion statuses are reserved for Prompt 15.
