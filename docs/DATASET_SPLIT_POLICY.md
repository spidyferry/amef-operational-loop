# Dataset Split Policy

Splits are grouped by scene/origin/time, not random row-level assignment. Duplicate groups, Facility, Zone, camera, time block, model version, and event series must remain in one split to prevent leakage.
