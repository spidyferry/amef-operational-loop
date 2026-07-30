import { z } from "zod";
export const taskTypes = [
  "FIELD_ZONE_OBSERVATION",
  "FRAME_ANNOTATION",
  "CAMERA_HEALTH_INSPECTION",
  "CONFLICT_REVIEW",
  "SAFE_ABSTENTION_REVIEW",
  "ZONE_CAPACITY_REVIEW",
  "OPERATIONAL_MODE_CONFIRMATION",
  "DATASET_ANNOTATION",
  "RESEARCH_VALIDATION",
] as const;
export const createHumanTaskSchema = z.object({
  taskType: z.enum(taskTypes),
  facilityId: z.string().uuid().optional(),
  zoneId: z.string().uuid().optional(),
  artifactId: z.string().uuid().optional(),
  blindness: z
    .enum(["BLIND", "PARTIALLY_BLIND", "NON_BLIND", "NOT_APPLICABLE"])
    .default("NOT_APPLICABLE"),
  priority: z.number().int().min(0).max(100).default(0),
  dueAt: z.string().datetime().optional(),
  expiresAt: z.string().datetime().optional(),
  instructions: z.array(z.string().min(1)).default([]),
});
export const assignmentSchema = z.object({
  assigneeUserId: z.string().uuid(),
  assignmentType: z.enum(["MANUAL", "ROLE_BASED"]).default("MANUAL"),
});
export const physicalResponseSchema = z
  .object({
    candidateState: z.enum(["S1", "S2", "S3", "S4"]).optional(),
    occupiedCount: z.number().int().nonnegative().optional(),
    vehicleClassCounts: z.record(z.number().int().nonnegative()).optional(),
    visibility: z.string().optional(),
    obstruction: z.string().optional(),
    operationalNotes: z.string().optional(),
    representedTime: z.string().datetime(),
    coverage: z.number().min(0).max(1).default(1),
    uncertainty: z.number().min(0).max(1).optional(),
    locationAssociation: z.string().optional(),
  })
  .refine(
    (v) =>
      v.candidateState !== undefined ||
      v.occupiedCount !== undefined ||
      v.vehicleClassCounts !== undefined ||
      v.visibility !== undefined ||
      v.operationalNotes !== undefined,
    { message: "At least one physical-condition claim is required" },
  );
export const cannotObserveSchema = z.object({
  reason: z.string().min(1),
  notes: z.string().optional(),
});
export const declineUnsafeSchema = z.object({
  reasonCategory: z.enum([
    "DRIVING",
    "UNSAFE_LOCATION",
    "WEATHER",
    "SECURITY",
    "OTHER",
  ]),
  notes: z.string().optional(),
});
