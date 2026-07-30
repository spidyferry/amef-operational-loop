# Exact Replay

Exact Replay freezes and reuses the historical Reasoning basis: Observation/Evidence membership, Evaluation inputs/results, dependency grouping, Configuration Bundle, Knowledge Usage references, method versions, Zone/Capacity versions, cutoff, and Reference Time.

It verifies deterministic reproduction only. It does not create an official Estimate, update Current Status, include late Evidence, use current Configuration or Knowledge, or alter historical records. A requested Configuration mismatch is rejected. Numeric comparison uses declared precision and tolerance and emits structured differences.
