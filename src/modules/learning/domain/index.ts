import { createHash } from "crypto";
import { z } from "zod";
export const questionTypes = [
  "ESTIMATE_ACCURACY_PATTERN",
  "PRODUCER_RELIABILITY",
  "CONTEXTUAL_EFFECT",
  "SOURCE_DEPENDENCY_PATTERN",
  "REASONING_CALIBRATION",
  "CONFLICT_RESOLUTION_PATTERN",
  "SAFE_ABSTENTION_ANALYSIS",
  "MODEL_PERFORMANCE_CONTEXT",
  "TEMPORAL_RELIABILITY_PATTERN",
  "ZONE_SPECIFIC_PATTERN",
] as const;
export const questionSchema = z.object({
  questionType: z.enum(questionTypes),
  subject: z.string().min(1),
  targetProducerId: z.string().uuid().optional(),
  targetProducerClass: z.string().optional(),
  observationMode: z.string().optional(),
  facilityId: z.string().uuid().optional(),
  zoneId: z.string().uuid().optional(),
  context: z.record(z.unknown()).default({}),
  timeRangeStart: z.coerce.date().optional(),
  timeRangeEnd: z.coerce.date().optional(),
  requiredValidationType: z.string().optional(),
  requiredIndependence: z.string().optional(),
  requiredBlindness: z.string().optional(),
  minimumEffectiveSample: z.number().int().positive().default(1),
  purpose: z.string().min(1),
  knowledgeCategoryTarget: z.string().min(1),
  configurationBundleId: z.string().uuid().optional(),
  learningMethodVersionId: z.string().uuid(),
});
export const candidateSchema = z.object({
  validationRecordId: z.string().uuid().optional(),
  sourceType: z.string().default("MANUAL_RESEARCH_SELECTION"),
  sourceId: z.string().uuid().optional(),
  payload: z.record(z.unknown()),
  lineage: z.record(z.unknown()).default({}),
});
export const episodeSchema = z.object({
  questionId: z.string().uuid(),
  candidateExperienceIds: z.array(z.string().uuid()).min(1).optional(),
});
export const hash = (v: unknown) =>
  createHash("sha256")
    .update(JSON.stringify(v, Object.keys((v ?? {}) as object).sort()))
    .digest("hex");
export const stateDistance = (a?: string | null, b?: string | null) => {
  const s = ["S1", "S2", "S3", "S4"];
  if (!a || !b || !s.includes(a) || !s.includes(b)) return null;
  return Math.abs(s.indexOf(a) - s.indexOf(b));
};
export const moduleDomain = "learning" as const;
