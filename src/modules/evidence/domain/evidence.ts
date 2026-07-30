export const EVIDENCE_LIFECYCLES = [
  "ESTABLISHED",
  "SUPERSEDED",
  "ARCHIVED",
  "REDACTED",
  "DELETED_UNDER_POLICY",
] as const;
export type EvidenceLifecycle = (typeof EVIDENCE_LIFECYCLES)[number];

export const FORBIDDEN_PERMANENT_EVIDENCE_FIELDS = [
  "contextualReliability",
  "potentialInfluence",
  "effectiveContribution",
  "candidateStateOutcome",
  "truth",
  "finalWeight",
] as const;
