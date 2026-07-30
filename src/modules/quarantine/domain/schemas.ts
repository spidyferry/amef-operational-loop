import { z } from "zod";
export const triggerTypes = [
  "HIGH_ENTROPY",
  "SEVERE_CONFLICT",
  "PERSISTENT_CONFLICT",
  "SAFE_ABSTENTION",
  "LOW_SUPPORT_MARGIN",
  "INADEQUATE_COVERAGE",
  "CAMERA_OBSTRUCTION",
  "SOURCE_INTEGRITY_ANOMALY",
  "PROVENANCE_ANOMALY",
  "MODEL_VERSION_ANOMALY",
  "SECURITY_CONCERN",
  "PRIVACY_CONCERN",
  "MANUAL_REVIEW",
  "VALIDATION_SEVERE_DIFFERENCE",
] as const;
export const openCaseSchema = z.object({
  zoneId: z.string().uuid(),
  triggerType: z.enum(triggerTypes),
  referenceTime: z.coerce.date(),
  sourceType: z.string().min(1),
  sourceId: z.string().uuid().optional(),
  sourceAnomalyKey: z.string().optional(),
  severity: z.string().optional(),
  details: z.record(z.unknown()).default({}),
  priority: z.number().int().default(0),
});
export const addTriggerSchema = openCaseSchema.omit({
  zoneId: true,
  referenceTime: true,
  priority: true,
});
export const assignmentSchema = z.object({
  assignedUserId: z.string().uuid(),
  role: z.string().min(1),
});
export const resolutionSchema = z.object({
  resolutionType: z.enum([
    "NEW_OPERATIONAL_ESTIMATE",
    "NEW_SAFE_ABSTENTION",
    "VALIDATION_COMPLETED",
    "CAMERA_REPAIRED",
    "SOURCE_DISABLED",
    "MODEL_ROLLED_BACK",
    "OPERATIONAL_MODE_CHANGED",
    "NO_ISSUE_FOUND",
    "EXPIRED_WITHOUT_RESOLUTION",
  ]),
  authoritativeReferenceType: z.string().min(1),
  authoritativeReferenceId: z.string().uuid().optional(),
  notes: z.string().optional(),
  finalStatus: z
    .enum(["RESOLVED_RELEASED", "RESOLVED_RESTRICTED", "RESOLVED_RETIRED"])
    .default("RESOLVED_RELEASED"),
});
export const maintenanceSchema = z.object({
  reason: z.string().min(1),
  cameraId: z.string().uuid().optional(),
});
