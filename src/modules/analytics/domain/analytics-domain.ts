import { createHash } from "node:crypto";
export const CANDIDATE_STATES = ["S1", "S2", "S3", "S4"] as const;
export function hash(value: unknown) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}
export type MetricValue = {
  code: string;
  numerator: number | null;
  denominator: number | null;
  value: number | null;
  noData: boolean;
  unit: string;
  definition: string;
  limitations: string[];
};
export function ratioMetric(
  code: string,
  n: number,
  d: number,
  definition: string,
): MetricValue {
  return {
    code,
    numerator: n,
    denominator: d,
    value: d === 0 ? null : n / d,
    noData: d === 0,
    unit: "ratio",
    definition,
    limitations: d === 0 ? ["NO_DATA_DENOMINATOR_ZERO"] : [],
  };
}
export const METRICS = [
  [
    "operational.estimate_rate",
    "Estimate rate",
    "Estimate outcomes divided by completed operational outcomes",
  ],
  [
    "operational.safe_abstention_rate",
    "Safe-Abstention rate",
    "Safe Abstention outcomes divided by completed operational outcomes",
  ],
  [
    "operational.technical_failure_rate",
    "Technical-failure rate",
    "Technical failures divided by attempted operational episodes",
  ],
  [
    "publication.stale_rate",
    "Stale-status rate",
    "Stale projections divided by published projections",
  ],
  [
    "validation.comparable_rate",
    "Comparable rate",
    "Comparable validations divided by completed validations",
  ],
  [
    "learning.no_update_rate",
    "Learning No Update rate",
    "No Update episodes divided by completed Learning episodes",
  ],
  [
    "dataset.snapshot_eligibility_rate",
    "Snapshot eligibility rate",
    "Eligible snapshots divided by assessed snapshots",
  ],
  [
    "reward.cooldown_rate",
    "Reward cooldown rate",
    "Cooldown rejections divided by reward assessments",
  ],
] as const;
export function assertNoS5(value: unknown) {
  if (JSON.stringify(value).includes('"S5"')) throw new Error("S5_PROHIBITED");
}
