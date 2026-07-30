import { createHash } from "crypto";
import { z } from "zod";
export const opportunityTriggers = [
  "HIGH_ENTROPY",
  "SAFE_ABSTENTION",
  "INSUFFICIENT_SOURCE_DIVERSITY",
  "MISSING_CROWD_CONTRIBUTION",
  "CAMERA_OBSTRUCTION",
  "HIGH_PRIORITY_QUARANTINE",
  "SCHEDULED_RESEARCH_SAMPLE",
  "FIELD_VALIDATION_REQUEST",
] as const;
export const policySchema = z
  .object({
    code: z.string().min(1),
    scope: z.record(z.unknown()).default({}),
    formula: z
      .object({
        baseParticipation: z.number().nonnegative().default(10),
        uncertaintyBonus: z.number().nonnegative().default(5),
        timelinessBonus: z.number().nonnegative().default(3),
        onSiteBonus: z.number().nonnegative().default(3),
        taskCompletionBonus: z.number().nonnegative().default(5),
        metadataQualityBonus: z.number().nonnegative().default(2),
        duplicatePenalty: z.number().nonnegative().default(10),
        abuseAdjustment: z.number().nonpositive().default(-10),
      })
      .strict(),
    cooldownPolicy: z.record(z.unknown()).default({ perZonePerWindow: true }),
    antiGamingPolicy: z.record(z.unknown()).default({}),
  })
  .superRefine((v, c) => {
    for (const k of Object.keys(v.formula))
      if (
        k.toLowerCase().includes("agreement") ||
        k.toLowerCase().includes("matching") ||
        k.toLowerCase().includes("alignment")
      )
        c.addIssue({
          code: "custom",
          message: "Reward-for-agreement fields are prohibited",
        });
  });
export const assessmentSchema = z.object({
  observationId: z.string().uuid(),
  opportunityId: z.string().uuid().optional(),
  humanTaskId: z.string().uuid().optional(),
});
export const opportunitySchema = z.object({
  zoneId: z.string().uuid(),
  processingWindowId: z.string().uuid().optional(),
  purpose: z.string().min(1),
  triggerType: z.enum(opportunityTriggers),
  priority: z.number().int().default(0),
  allowedContributorClass: z.string().default("HUMAN_CROWD"),
  maximumRewards: z.number().int().positive().default(100),
  blindContributionRequired: z.boolean().default(false),
  startsAt: z.coerce.date().default(() => new Date()),
  expiresAt: z.coerce.date(),
  sourceType: z.string(),
  sourceId: z.string().uuid().optional(),
});
export const stableHash = (x: unknown) =>
  createHash("sha256")
    .update(JSON.stringify(x, Object.keys(x as any).sort()))
    .digest("hex");
export function calculatePoints(
  i: {
    baseParticipation: number;
    uncertaintyBonus: number;
    timelinessBonus: number;
    onSiteBonus: number;
    taskCompletionBonus: number;
    metadataQualityBonus: number;
    duplicatePenalty: number;
    abuseAdjustment: number;
  },
  f: {
    uncertainty: boolean;
    timely: boolean;
    onSite: boolean;
    taskCompleted: boolean;
    metadataQuality: boolean;
    duplicate: boolean;
    abuse: boolean;
  },
) {
  return Math.max(
    0,
    i.baseParticipation +
      (f.uncertainty ? i.uncertaintyBonus : 0) +
      (f.timely ? i.timelinessBonus : 0) +
      (f.onSite ? i.onSiteBonus : 0) +
      (f.taskCompleted ? i.taskCompletionBonus : 0) +
      (f.metadataQuality ? i.metadataQualityBonus : 0) -
      (f.duplicate ? i.duplicatePenalty : 0) +
      (f.abuse ? i.abuseAdjustment : 0),
  );
}
export const moduleDomain = "rewards" as const;
