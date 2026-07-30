export const SUFFICIENCY_OUTCOMES = [
  "SUFFICIENT",
  "INSUFFICIENT",
  "SUFFICIENCY_TECHNICAL_FAILURE",
] as const;
export type SufficiencyOutcome = (typeof SUFFICIENCY_OUTCOMES)[number];
export const SUFFICIENCY_REASONS = [
  "NO_CURRENT_EVIDENCE",
  "INSUFFICIENT_TOTAL_EFFECTIVE_CONTRIBUTION",
  "INSUFFICIENT_INDEPENDENT_GROUPS",
  "INSUFFICIENT_TOP_STATE_SUPPORT",
  "INSUFFICIENT_SUPPORT_MARGIN",
  "HIGH_NORMALIZED_ENTROPY",
  "MATERIAL_UNRESOLVED_CONFLICT",
  "INADEQUATE_ZONE_COVERAGE",
  "CAPACITY_UNAVAILABLE",
  "NORMALIZED_SUPPORT_UNDEFINED",
  "SINGLE_SOURCE_FALLBACK_NOT_PERMITTED",
  "SINGLE_SOURCE_REQUIREMENTS_NOT_MET",
  "EVIDENCE_BASIS_INCOMPLETE",
] as const;
export interface SufficiencyPolicy {
  totalEffectiveContribution: number;
  minimumInformationGroups: number;
  topStateSupport: number;
  supportMargin: number;
  normalizedEntropyExclusiveUpper: number;
  minimumZoneCoverage: number;
  singleSource: {
    enabled: boolean;
    crowdOnlyEnabled: boolean;
    approvedSourceClasses: string[];
    maxAgeSeconds: number;
    minimumContextualReliability: number;
    minimumTopStateSupport: number;
    maximumEntropy: number;
  };
}
export interface SufficiencyMetrics {
  currentEvidenceCount: number;
  totalContribution: number;
  groupCount: number;
  topStateSupport?: number;
  margin?: number;
  entropy?: number;
  zoneCoverage: number;
  severeConflict: boolean;
  capacityMissing: boolean;
  basisComplete: boolean;
}
export function assessMultiSource(m: SufficiencyMetrics, p: SufficiencyPolicy) {
  const criteria = [
    {
      code: "CURRENT_EVIDENCE",
      pass: m.currentEvidenceCount > 0,
      reason: "NO_CURRENT_EVIDENCE",
      hard: true,
    },
    {
      code: "TOTAL_EFFECTIVE_CONTRIBUTION",
      pass: m.totalContribution >= p.totalEffectiveContribution,
      reason: "INSUFFICIENT_TOTAL_EFFECTIVE_CONTRIBUTION",
      hard: m.totalContribution === 0,
    },
    {
      code: "EFFECTIVE_INFORMATION_GROUPS",
      pass: m.groupCount >= p.minimumInformationGroups,
      reason: "INSUFFICIENT_INDEPENDENT_GROUPS",
      hard: false,
    },
    {
      code: "TOP_STATE_SUPPORT",
      pass:
        m.topStateSupport !== undefined &&
        m.topStateSupport >= p.topStateSupport,
      reason: "INSUFFICIENT_TOP_STATE_SUPPORT",
      hard: false,
    },
    {
      code: "SUPPORT_MARGIN",
      pass: m.margin !== undefined && m.margin >= p.supportMargin,
      reason: "INSUFFICIENT_SUPPORT_MARGIN",
      hard: false,
    },
    {
      code: "NORMALIZED_ENTROPY",
      pass:
        m.entropy !== undefined &&
        m.entropy < p.normalizedEntropyExclusiveUpper,
      reason:
        m.entropy === undefined
          ? "NORMALIZED_SUPPORT_UNDEFINED"
          : "HIGH_NORMALIZED_ENTROPY",
      hard: m.entropy === undefined,
    },
    {
      code: "ZONE_COVERAGE",
      pass: m.zoneCoverage >= p.minimumZoneCoverage,
      reason: "INADEQUATE_ZONE_COVERAGE",
      hard: false,
    },
    {
      code: "UNRESOLVED_INTEGRITY",
      pass: !m.severeConflict,
      reason: "MATERIAL_UNRESOLVED_CONFLICT",
      hard: m.severeConflict,
    },
    {
      code: "CAPACITY_AVAILABLE",
      pass: !m.capacityMissing,
      reason: "CAPACITY_UNAVAILABLE",
      hard: m.capacityMissing,
    },
    {
      code: "BASIS_COMPLETE",
      pass: m.basisComplete,
      reason: "EVIDENCE_BASIS_INCOMPLETE",
      hard: !m.basisComplete,
    },
  ];
  return {
    criteria,
    reasons: criteria.filter((x) => !x.pass).map((x) => x.reason),
    hardFail: criteria.some((x) => !x.pass && x.hard),
    passed: criteria.every((x) => x.pass),
  };
}
