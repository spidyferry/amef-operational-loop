# Outcome Exclusivity

`ReasoningOfficialOutcome.episodeId` is unique and is the concurrency anchor. A serializable completion transaction creates exactly one anchor of type `ESTIMATE` or `SAFE_ABSTENTION`, followed by the matching child record. Unique constraints prevent duplicate children; database triggers reject mismatched child types and mutation of official outcomes. Technical failure creates neither official outcome.
