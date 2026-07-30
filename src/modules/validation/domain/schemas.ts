import { z } from "zod";
export const validationTargetTypes = [
  "ESTIMATE",
  "SAFE_ABSTENTION",
  "EVIDENCE",
  "MODEL_INFERENCE_EVIDENCE",
  "CROWD_EVIDENCE",
  "OFFICER_EVIDENCE",
  "CANDIDATE_STATE_SUPPORT",
  "OCCUPANCY_QUANTITY",
  "ZONE_CAPACITY",
  "CURRENT_STATUS_PROJECTION",
] as const;
export const assignmentSchema = z.object({
  referenceEvidenceId: z.string().uuid(),
  targetType: z.enum(validationTargetTypes),
  targetId: z.string().uuid(),
  role: z.string().min(1),
  purpose: z.string().min(1),
  scope: z.record(z.unknown()).default({}),
  limitations: z.array(z.string()).default([]),
});
export const comparisonSchema = z.object({
  assignmentId: z.string().uuid(),
  configuredTolerance: z.number().nonnegative().default(0),
  timeToleranceSeconds: z.number().positive().default(120),
  proposeLearningCandidate: z.boolean().default(true),
});
export type ValidationTargetType = (typeof validationTargetTypes)[number];
