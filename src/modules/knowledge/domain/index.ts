import { createHash } from "node:crypto";
import { z } from "zod";
export const lifecycleActionSchema = z.object({
  reason: z.string().min(1).optional(),
  effectiveTime: z.coerce.date().optional(),
  successorVersionId: z.string().uuid().optional(),
});
export const importSchema = z.object({
  sourceSystem: z.string().min(1),
  authority: z.string().min(1),
  sourceVersion: z.string().min(1),
  mapping: z.record(z.unknown()),
  rationale: z.string().min(1),
  scope: z.record(z.unknown()),
  limitations: z.array(z.string()).default([]),
  category: z.string(),
  subjectType: z.string(),
  subjectIdentity: z.string(),
  statement: z.string(),
  structuredValue: z.unknown(),
});
export const resolveSchema = z.object({
  category: z.string(),
  process: z.string().optional(),
  purpose: z.string().optional(),
  producerId: z.string().uuid().optional(),
  producerClass: z.string().optional(),
  observationMode: z.string().optional(),
  facilityId: z.string().uuid().optional(),
  zoneId: z.string().uuid().optional(),
  context: z.record(z.unknown()).default({}),
  referenceTime: z.coerce.date(),
  configurationBundleId: z.string().uuid().optional(),
});
export const trustSchema = z.object({
  producerId: z.string().uuid(),
  producerClass: z.string().optional(),
  observationMode: z.string().optional(),
  facilityId: z.string().uuid().optional(),
  zoneId: z.string().uuid().optional(),
  context: z.record(z.unknown()).default({}),
  referenceTime: z.coerce.date(),
  configurationBundleId: z.string().uuid().optional(),
});
export const stableHash = (x: unknown) =>
  createHash("sha256")
    .update(JSON.stringify(x, Object.keys((x ?? {}) as object).sort()))
    .digest("hex");
export const clamp = (n: number) => Math.max(0, Math.min(1, n));
