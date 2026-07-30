import { createHash } from "crypto";
import { z } from "zod";
export const candidateStates = ["S1", "S2", "S3", "S4"] as const;
export const snapshotCreateSchema = z
  .object({
    type: z.enum([
      "SCHEDULED_OPERATIONAL",
      "EVENT_ENRICHED",
      "ESTIMATE_OUTCOME",
      "SAFE_ABSTENTION_OUTCOME",
      "VALIDATION_REFERENCE",
      "RETROSPECTIVE_ESTIMATE",
      "QUARANTINE_REVIEW",
      "CAMERA_QUALITY",
      "MODEL_ERROR_ANALYSIS",
      "RESEARCH_SAMPLE",
    ]),
    sourceType: z.string().min(1),
    sourceId: z.string().uuid(),
    referenceTime: z.coerce.date(),
    facilityId: z.string().uuid().optional(),
    zoneId: z.string().uuid().optional(),
    candidateState: z.enum(candidateStates).optional(),
    labelOrigin: z.enum([
      "AMEF_OPERATIONAL_ESTIMATE",
      "AMEF_RETROSPECTIVE_ESTIMATE",
      "AMEF_SAFE_ABSTENTION",
      "VALIDATION_REFERENCE_EVIDENCE",
      "HUMAN_FRAME_ANNOTATION",
      "INDEPENDENT_FIELD_REFERENCE",
      "CONTROLLED_TEST_FIXTURE",
      "EXTERNAL_GROUND_TRUTH_IMPORT",
      "UNKNOWN_LABEL_ORIGIN",
    ]),
    governedImportId: z.string().uuid().optional(),
  })
  .superRefine((x, c) => {
    if (x.labelOrigin === "AMEF_SAFE_ABSTENTION" && x.candidateState)
      c.addIssue({
        code: "custom",
        message: "Safe Abstention must not have Candidate State",
        path: ["candidateState"],
      });
    if (x.labelOrigin === "EXTERNAL_GROUND_TRUTH_IMPORT" && !x.governedImportId)
      c.addIssue({
        code: "custom",
        message: "Governed import lineage required",
        path: ["governedImportId"],
      });
  });
export const datasetCreateSchema = z.object({
  code: z.string().min(2),
  name: z.string().min(2),
  description: z.string().optional(),
  purpose: z.string().min(2),
});
export const versionCreateSchema = z.object({
  schemaVersion: z.string().default("1.0"),
  purpose: z.string(),
  criteria: z.record(z.any()).default({}),
  privacyPolicy: z.record(z.any()).default({}),
});
export const stableHash = (x: unknown) =>
  createHash("sha256")
    .update(JSON.stringify(x, Object.keys((x as any) || {}).sort()))
    .digest("hex");
export function qualityClass(input: {
  origin: string;
  validated?: boolean;
  independent?: boolean;
  entropy?: number;
  margin?: number;
  limitations?: unknown[];
  eligible?: boolean;
}) {
  if (input.eligible === false) return "Q6_INELIGIBLE_OR_RESEARCH_ONLY";
  if (input.origin === "AMEF_SAFE_ABSTENTION")
    return "Q5_SAFE_ABSTENTION_OR_UNCERTAINTY";
  if (
    input.origin === "EXTERNAL_GROUND_TRUTH_IMPORT" ||
    input.origin === "INDEPENDENT_FIELD_REFERENCE"
  )
    return input.independent
      ? "Q1_INDEPENDENT_CONTROLLED_REFERENCE"
      : "Q2_VALIDATED_HIGH_CONFIDENCE";
  if (input.validated && input.independent)
    return "Q2_VALIDATED_HIGH_CONFIDENCE";
  if (
    (input.entropy ?? 1) < 0.4 &&
    (input.margin ?? 0) > 0.25 &&
    !input.limitations?.length
  )
    return "Q3_OPERATIONAL_ESTIMATE_WITH_STRONG_SUPPORT";
  return "Q4_OPERATIONAL_ESTIMATE_WITH_LIMITATIONS";
}
export function splitForKey(key: string): "TRAIN" | "VALIDATION" | "TEST" {
  const n =
    parseInt(createHash("sha256").update(key).digest("hex").slice(0, 8), 16) %
    100;
  return n < 70 ? "TRAIN" : n < 85 ? "VALIDATION" : "TEST";
}
