import { z } from "zod";
export const dataClassifications = [
  "PUBLIC",
  "INTERNAL",
  "CONFIDENTIAL",
  "RESTRICTED_PERSONAL",
  "RESTRICTED_SECURITY",
  "RESEARCH_CONTROLLED",
] as const;
export type DataClassification = (typeof dataClassifications)[number];
export const privacyRequestSchema = z
  .object({
    type: z.enum([
      "ACCESS_EXPORT",
      "CORRECTION",
      "ACCOUNT_DISABLE",
      "DELETION",
      "PROCESSING_RESTRICTION",
      "RETENTION_HOLD",
    ]),
    reason: z.string().min(3).max(1000),
    scope: z.record(z.unknown()).default({}),
  })
  .strict();
export const retentionRunSchema = z
  .object({
    policyCode: z.string().min(1).max(100),
    dryRun: z.boolean().default(true),
    idempotencyKey: z.string().uuid(),
  })
  .strict();
export const releaseCreateSchema = z
  .object({
    semanticVersion: z.string().regex(/^\d+\.\d+\.\d+([+-][A-Za-z0-9.-]+)?$/),
    sourceRevision: z.string().min(7).max(128),
    environment: z.enum(["development", "test", "staging", "production"]),
    components: z
      .array(
        z.object({
          type: z.string().min(1),
          identity: z.string().min(1),
          integrityHash: z.string().min(16),
        }),
      )
      .min(1),
  })
  .strict();
export function sanitizeObjectKey(value: string) {
  if (
    value.includes("..") ||
    value.startsWith("/") ||
    /\\/.test(value) ||
    !/^[-a-zA-Z0-9_./]+$/.test(value)
  )
    throw new Error("UNSAFE_OBJECT_KEY");
  return value;
}
export function safeCsvCell(value: unknown) {
  const s = String(value ?? "");
  return /^[=+\-@]/.test(s) ? `'${s}` : s;
}
