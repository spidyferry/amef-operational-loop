import { z } from "zod";

export const moduleDomain = "configuration" as const;

export const CONFIGURATION_LIFECYCLES = [
  "DRAFT",
  "UNDER_REVIEW",
  "APPROVED",
  "SCHEDULED",
  "ACTIVE",
  "SUPERSEDED",
  "ROLLED_BACK",
  "RETIRED",
  "REJECTED",
] as const;
export type ConfigurationLifecycle = (typeof CONFIGURATION_LIFECYCLES)[number];

export const CONFIGURATION_SCOPES = [
  "GLOBAL",
  "TENANT",
  "ENVIRONMENT",
  "FACILITY",
  "ZONE",
  "PROCESS",
  "PURPOSE",
  "SOURCE_CLASS",
] as const;
export type ConfigurationScopeType = (typeof CONFIGURATION_SCOPES)[number];

export const CONFIGURATION_CATEGORIES = [
  "CANDIDATE_STATE_BOUNDARIES",
  "OPERATIONAL_WINDOW",
  "OPERATIONAL_CADENCE",
  "EVIDENCE_CUTOFF_POLICY",
  "FRESHNESS_POLICY",
  "QUALIFICATION_POLICY",
  "EVALUATION_POLICY",
  "CONTEXTUAL_RELIABILITY",
  "POTENTIAL_INFLUENCE",
  "DEPENDENCY_POLICY",
  "CONFLICT_POLICY",
  "REASONING_POLICY",
  "SUFFICIENCY_POLICY",
  "SINGLE_SOURCE_FALLBACK",
  "LEARNING_POLICY",
  "VALIDATION_POLICY",
  "QUARANTINE_POLICY",
  "REWARD_POLICY",
  "PUBLICATION_STALENESS",
  "ARTIFACT_RETENTION",
  "PRIVACY_POLICY",
  "SAFETY_POLICY",
  "DATASET_POLICY",
  "MODEL_DEPLOYMENT_POLICY",
  "GENERAL",
] as const;
export type ConfigurationCategory = (typeof CONFIGURATION_CATEGORIES)[number];

export const scopePrecedence: Record<ConfigurationScopeType, number> = {
  GLOBAL: 10,
  TENANT: 20,
  ENVIRONMENT: 30,
  FACILITY: 40,
  ZONE: 50,
  PROCESS: 60,
  PURPOSE: 70,
  SOURCE_CLASS: 80,
};

const boundarySchema = z.object({
  state: z.enum(["S1", "S2", "S3", "S4"]),
  lower: z.number().nonnegative(),
  lowerInclusive: z.boolean(),
  upper: z.number().positive().nullable(),
  upperInclusive: z.boolean(),
});

export interface ValidationIssue {
  path: string;
  message: string;
}
export interface ConfigurationValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

export function validateCandidateStateBoundaries(
  value: unknown,
): ConfigurationValidationResult {
  const parsed = z.array(boundarySchema).length(4).safeParse(value);
  if (!parsed.success)
    return {
      valid: false,
      issues: parsed.error.issues.map((i) => ({
        path: i.path.join("."),
        message: i.message,
      })),
    };
  const rows = [...parsed.data].sort((a, b) => a.lower - b.lower);
  const expected = ["S1", "S2", "S3", "S4"];
  const issues: ValidationIssue[] = [];
  if (rows.some((r, i) => r.state !== expected[i]))
    issues.push({
      path: "states",
      message: "Exactly S1, S2, S3, S4 are required; S5 is prohibited.",
    });
  const exact = [
    [0, true, 0.3, true],
    [0.3, false, 0.85, true],
    [0.85, false, 1.0, false],
    [1.0, true, null, false],
  ] as const;
  rows.forEach((r, i) => {
    const e = exact[i];
    if (!e) return;
    if (
      r.lower !== e[0] ||
      r.lowerInclusive !== e[1] ||
      r.upper !== e[2] ||
      r.upperInclusive !== e[3]
    ) {
      issues.push({
        path: `${r.state}`,
        message: `Boundary must be ${r.state === "S1" ? "[0,0.30]" : r.state === "S2" ? "(0.30,0.85]" : r.state === "S3" ? "(0.85,1.00)" : "[1.00,infinity)"}.`,
      });
    }
  });
  return { valid: issues.length === 0, issues };
}

export function validateConfiguration(
  category: ConfigurationCategory,
  value: unknown,
): ConfigurationValidationResult {
  if (category === "CANDIDATE_STATE_BOUNDARIES")
    return validateCandidateStateBoundaries(value);
  const issues: ValidationIssue[] = [];
  if (["OPERATIONAL_WINDOW", "OPERATIONAL_CADENCE"].includes(category)) {
    const p = z.object({ seconds: z.number().positive() }).safeParse(value);
    if (!p.success)
      issues.push({ path: "seconds", message: "Must be a positive number." });
  }
  if (category === "FRESHNESS_POLICY") {
    const p = z
      .object({
        veryFreshSeconds: z.number().nonnegative(),
        horizonSeconds: z.number().positive(),
        stalenessSeconds: z.number().positive(),
      })
      .safeParse(value);
    if (!p.success)
      issues.push(
        ...p.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      );
    else if (p.data.horizonSeconds <= p.data.veryFreshSeconds)
      issues.push({
        path: "horizonSeconds",
        message: "Freshness horizon must exceed Very-Fresh boundary.",
      });
  }
  if (category === "SUFFICIENCY_POLICY") {
    const p = z
      .object({
        totalContribution: z.number().nonnegative(),
        minimumGroups: z.number().int().positive(),
        topSupport: z.number().min(0).max(1),
        margin: z.number().min(0).max(1),
        entropy: z.number().min(0).max(1),
      })
      .safeParse(value);
    if (!p.success)
      issues.push(
        ...p.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      );
  }
  if (category === "REWARD_POLICY") {
    const p = z.record(z.unknown()).safeParse(value);
    if (!p.success)
      issues.push({
        path: "value",
        message: "Reward policy must be an object.",
      });
    else {
      for (const forbidden of [
        "rewardForAgreement",
        "contextualReliability",
        "potentialInfluence",
        "effectiveContribution",
        "estimateConfidence",
      ]) {
        if (forbidden in p.data)
          issues.push({
            path: forbidden,
            message: `${forbidden} is prohibited in Reward policy.`,
          });
      }
    }
  }
  return { valid: issues.length === 0, issues };
}

export interface ResolutionContext {
  tenantId?: string;
  environment: string;
  facilityId?: string;
  zoneId?: string;
  process?: string;
  purpose?: string;
  sourceClass?: string;
  referenceTime: Date;
}

export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

export interface ConfigurationItemRecord {
  id: string;
  key: string;
  category?: string;
  description: string | null;
  dataType: string;
  createdAt: string;
  updatedAt: string;
}
export interface ConfigurationVersionRecord {
  id: string;
  itemId: string;
  versionNumber: number;
  value: unknown;
  status: string;
  scopeType: string;
  scopeId: string | null;
  effectiveFrom: string;
  effectiveUntil: string | null;
  recordedAt: string;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
export interface ConfigurationBundleRecord {
  id: string;
  name: string;
  status: string;
  frozenAt: string | null;
  createdAt: string;
  updatedAt: string;
}
export interface ConfigurationRepository {
  findItemByKey(key: string): Promise<ConfigurationItemRecord | null>;
  listItems(): Promise<ConfigurationItemRecord[]>;
  findActiveVersionByKey(
    key: string,
  ): Promise<ConfigurationVersionRecord | null>;
  findVersionsByItem(itemId: string): Promise<ConfigurationVersionRecord[]>;
  findBundleById(id: string): Promise<ConfigurationBundleRecord | null>;
  listBundles(): Promise<ConfigurationBundleRecord[]>;
}
