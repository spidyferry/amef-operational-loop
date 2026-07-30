export const QUALIFICATION_PURPOSES = [
  "CURRENT_OPERATIONAL_ESTIMATION",
  "RETROSPECTIVE_ESTIMATION",
  "VALIDATION_REFERENCE",
  "LEARNING_CANDIDATE",
  "DATASET_CANDIDATE",
  "RESEARCH_ANALYSIS",
] as const;
export type QualificationPurposeCode = (typeof QUALIFICATION_PURPOSES)[number];

export const QUALIFICATION_OUTCOMES = [
  "QUALIFIED",
  "QUALIFIED_WITH_LIMITATIONS",
  "NOT_QUALIFIED",
  "QUALIFICATION_TECHNICAL_FAILURE",
] as const;
export type QualificationOutcome = (typeof QUALIFICATION_OUTCOMES)[number];

export type RuleResult = {
  ruleCode: string;
  ruleVersion: string;
  outcome: "PASS" | "FAIL" | "LIMITATION";
  reasonCode?: string;
  details?: Record<string, unknown>;
};
export type QualificationDecision = {
  outcome: Exclude<QualificationOutcome, "QUALIFICATION_TECHNICAL_FAILURE">;
  reasons: string[];
  limitations: string[];
  rules: RuleResult[];
};

const supportedClaims = new Set([
  "CANDIDATE_STATE",
  "OCCUPIED_QUANTITY",
  "AVAILABLE_QUANTITY",
  "VEHICLE_CLASS_COUNT",
  "OPERATIONAL_CONDITION_NOTE",
  "VISIBILITY_OBSTRUCTION",
  "CANNOT_DETERMINE",
  "CANNOT_OBSERVE",
  "ARTIFACT_INTERPRETATION",
]);
const countClaims = new Set([
  "OCCUPIED_QUANTITY",
  "AVAILABLE_QUANTITY",
  "VEHICLE_CLASS_COUNT",
]);
const supportedUnits = new Set([
  "COUNT",
  "VEHICLE",
  "SPACE",
  "CAR_EQUIVALENT_SPACE",
  "RATIO",
  "PERCENT",
  null,
]);

function scalar(value: unknown): unknown {
  if (
    value &&
    typeof value === "object" &&
    "value" in (value as Record<string, unknown>)
  )
    return (value as Record<string, unknown>).value;
  return value;
}

export function evaluateClaim(input: {
  claimType: string;
  originalValue: unknown;
  normalizedValue: unknown;
  unit: string | null;
  representedTime: Date;
  precision: string;
  uncertainty: unknown;
  provenance: unknown;
  hasTarget: boolean;
  facilityExists: boolean;
  zoneExists: boolean;
  producerAuthorized: boolean;
  withdrawn: boolean;
  correctionLineageValid: boolean;
  artifactCount: number;
  purpose: QualificationPurposeCode;
}): QualificationDecision {
  const rules: RuleResult[] = [];
  const failures: string[] = [];
  const limitations: string[] = [];
  const add = (
    ruleCode: string,
    outcome: RuleResult["outcome"],
    reasonCode?: string,
    details?: Record<string, unknown>,
  ) => {
    rules.push({
      ruleCode,
      ruleVersion: "1.0.0",
      outcome,
      reasonCode,
      details,
    });
    if (outcome === "FAIL" && reasonCode) failures.push(reasonCode);
    if (outcome === "LIMITATION" && reasonCode) limitations.push(reasonCode);
  };
  add(
    "SUPPORTED_CLAIM_TYPE",
    supportedClaims.has(input.claimType) ? "PASS" : "FAIL",
    supportedClaims.has(input.claimType) ? undefined : "UNSUPPORTED_CLAIM_TYPE",
  );
  const value = scalar(input.normalizedValue ?? input.originalValue);
  if (input.claimType === "CANDIDATE_STATE")
    add(
      "CANDIDATE_STATE_VALID",
      ["S1", "S2", "S3", "S4"].includes(String(value)) ? "PASS" : "FAIL",
      String(value) === "S5" ? "S5_PROHIBITED" : "INVALID_CANDIDATE_STATE",
    );
  else add("CANDIDATE_STATE_VALID", "PASS");
  add(
    "TARGET_RESOLVABLE",
    input.hasTarget && input.facilityExists && input.zoneExists
      ? "PASS"
      : "FAIL",
    input.hasTarget && input.facilityExists && input.zoneExists
      ? undefined
      : "TARGET_UNRESOLVED",
  );
  add(
    "PURPOSE_SUPPORTED",
    QUALIFICATION_PURPOSES.includes(input.purpose) ? "PASS" : "FAIL",
    QUALIFICATION_PURPOSES.includes(input.purpose)
      ? undefined
      : "PURPOSE_UNSUPPORTED",
  );
  add(
    "PRODUCER_AUTHORIZED",
    input.producerAuthorized ? "PASS" : "FAIL",
    input.producerAuthorized
      ? undefined
      : "PRODUCER_NOT_AUTHORIZED_FOR_PURPOSE",
  );
  add(
    "UNIT_SUPPORTED",
    supportedUnits.has(input.unit) ? "PASS" : "FAIL",
    supportedUnits.has(input.unit) ? undefined : "UNSUPPORTED_UNIT",
  );
  if (countClaims.has(input.claimType))
    add(
      "COUNT_NON_NEGATIVE",
      typeof value === "number" && Number.isFinite(value) && value >= 0
        ? "PASS"
        : "FAIL",
      "NEGATIVE_OR_INVALID_COUNT",
    );
  else add("COUNT_NON_NEGATIVE", "PASS");
  add(
    "WITHDRAWAL_STATE",
    !input.withdrawn ||
      input.purpose === "RETROSPECTIVE_ESTIMATION" ||
      input.purpose === "RESEARCH_ANALYSIS"
      ? "PASS"
      : "FAIL",
    !input.withdrawn ||
      input.purpose === "RETROSPECTIVE_ESTIMATION" ||
      input.purpose === "RESEARCH_ANALYSIS"
      ? undefined
      : "OBSERVATION_WITHDRAWN_FOR_CURRENT_USE",
  );
  add(
    "CORRECTION_LINEAGE",
    input.correctionLineageValid ? "PASS" : "FAIL",
    input.correctionLineageValid ? undefined : "INVALID_CORRECTION_LINEAGE",
  );
  const provenancePresent =
    !!input.provenance &&
    (typeof input.provenance !== "object" ||
      Object.keys(input.provenance as object).length > 0);
  add(
    "PROVENANCE_PRESENT",
    provenancePresent ? "PASS" : "LIMITATION",
    provenancePresent ? undefined : "MISSING_PROVENANCE",
  );
  if (["FRAME_ANNOTATION", "ARTIFACT_INTERPRETATION"].includes(input.claimType))
    add(
      "ARTIFACT_PROVENANCE",
      input.artifactCount > 0 ? "PASS" : "FAIL",
      input.artifactCount > 0 ? undefined : "ARTIFACT_PROVENANCE_REQUIRED",
    );
  else add("ARTIFACT_PROVENANCE", "PASS");
  if (
    ["APPROXIMATE", "MINUTE", "HOUR", "DAY", "UNKNOWN"].includes(
      input.precision,
    )
  )
    add(
      "REPRESENTED_TIME_PRECISION",
      "LIMITATION",
      "APPROXIMATE_REPRESENTED_TIME",
    );
  else add("REPRESENTED_TIME_PRECISION", "PASS");
  if (input.uncertainty)
    add("UNCERTAINTY", "LIMITATION", "UNCERTAIN_CLASSIFICATION");
  else add("UNCERTAINTY", "PASS");
  const outcome = failures.length
    ? "NOT_QUALIFIED"
    : limitations.length
      ? "QUALIFIED_WITH_LIMITATIONS"
      : "QUALIFIED";
  return {
    outcome,
    reasons: [...new Set(failures)],
    limitations: [...new Set(limitations)],
    rules,
  };
}
