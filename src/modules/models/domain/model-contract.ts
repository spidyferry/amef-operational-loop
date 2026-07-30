import { z } from "zod";
export const modelCandidateState = z.enum(["S1", "S2", "S3", "S4"]);
export const prohibitedOfficialOutputFields = [
  "evidence",
  "contextualReliability",
  "effectiveContribution",
  "sufficiency",
  "estimate",
  "safeAbstention",
] as const;
export const isOperationallyApproved = (l: string) =>
  l === "APPROVED_FOR_OPERATIONAL_USE" || l === "ACTIVE";
