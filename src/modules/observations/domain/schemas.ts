import { z } from "zod";

export const observationModes = [
  "CROWD_STATE_REPORT",
  "CROWD_COUNT_REPORT",
  "OFFICER_FIELD_REPORT",
  "FRAME_ANNOTATION",
  "MODEL_INFERENCE",
  "CAMERA_SENSOR_EVENT",
  "SYSTEM_IMPORT",
  "CROWD_CONTEXT_REPORT",
  "CORRECTION",
  "WITHDRAWAL",
] as const;

export const claimTypes = [
  "CANDIDATE_STATE",
  "OCCUPIED_QUANTITY",
  "AVAILABLE_QUANTITY",
  "VEHICLE_CLASS_COUNT",
  "OPERATIONAL_CONDITION_NOTE",
  "VISIBILITY_OBSTRUCTION",
  "CANNOT_DETERMINE",
  "CANNOT_OBSERVE",
  "ARTIFACT_INTERPRETATION",
] as const;

const jsonValue: z.ZodType<unknown> = z.lazy(() =>
  z.union([
    z.string(),
    z.number().finite(),
    z.boolean(),
    z.null(),
    z.array(jsonValue),
    z.record(jsonValue),
  ]),
);

export const claimInputSchema = z
  .object({
    type: z.enum(claimTypes),
    originalValue: jsonValue,
    normalizedValue: jsonValue.optional(),
    unit: z.string().max(64).optional(),
    representedTime: z.string().datetime({ offset: true }).optional(),
    producerConfidence: z.number().min(0).max(1).optional(),
    uncertainty: jsonValue.optional(),
    provenance: z.record(jsonValue).default({}),
  })
  .superRefine((claim, ctx) => {
    if (claim.type === "CANDIDATE_STATE") {
      const value =
        typeof claim.normalizedValue === "string"
          ? claim.normalizedValue
          : claim.originalValue;
      if (!["S1", "S2", "S3", "S4"].includes(String(value))) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Candidate State must be S1-S4; S5 is prohibited",
        });
      }
    }
    if (
      [
        "OCCUPIED_QUANTITY",
        "AVAILABLE_QUANTITY",
        "VEHICLE_CLASS_COUNT",
      ].includes(claim.type)
    ) {
      const value = claim.normalizedValue ?? claim.originalValue;
      if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Quantity claims require a finite non-negative number",
        });
      }
    }
  });

export const observationInputSchema = z.object({
  producerId: z.string().uuid(),
  producerRegistrationId: z.string().uuid(),
  observationMode: z.enum(observationModes),
  schemaVersion: z.string().min(1).max(32).default("1.0"),
  originalRepresentation: jsonValue,
  facilityId: z.string().uuid().optional(),
  zoneId: z.string().uuid().optional(),
  representedTime: z.string().datetime({ offset: true }),
  representedTimePrecision: z.enum([
    "EXACT",
    "SECOND",
    "MINUTE",
    "APPROXIMATE",
    "UNKNOWN",
  ]),
  representedTimeUncertaintySeconds: z.number().min(0).optional(),
  submittedTime: z.string().datetime({ offset: true }),
  purposeHints: z.array(z.string().min(1).max(80)).max(20).default([]),
  artifactIds: z.array(z.string().uuid()).max(20).default([]),
  exposure: z
    .object({
      type: z.string().min(1).max(80),
      exposedValue: jsonValue.optional(),
      blindnessState: z.string().max(80).optional(),
    })
    .optional(),
  claims: z.array(claimInputSchema).min(1).max(100),
  contributorContext: z
    .object({
      geofenceAssessmentId: z.string().uuid().optional(),
      safetyDecision: z.enum([
        "SAFE_TO_REPORT",
        "DEFER_UNTIL_STOPPED",
        "UNSAFE_EXIT",
        "NOT_ASSESSED",
      ]),
      motionState: z.string().max(80).optional(),
      speedMps: z.number().finite().nonnegative().optional(),
      source: z.string().max(80).default("CONTRIBUTOR_APP"),
      limitations: z.array(z.string().max(100)).max(20).default([]),
    })
    .optional(),
});

export const correctionInputSchema = z.object({
  reasonCode: z.string().min(1).max(100),
  correctedFieldMapping: z.record(z.string()),
  observation: observationInputSchema
    .omit({ observationMode: true })
    .extend({ observationMode: z.literal("CORRECTION") }),
});

export const withdrawalInputSchema = z.object({
  reasonCode: z.string().min(1).max(100),
  notes: z.string().max(2000).optional(),
});

export type ObservationInput = z.infer<typeof observationInputSchema>;
