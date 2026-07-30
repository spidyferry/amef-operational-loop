export const RESEARCH_SCENARIO_VERSION = 1;
export const RESEARCH_ZONE_CODE = "PE-THESIS-Z01";
export const RESEARCH_ZONE_STABLE_KEY = "pe-thesis-zone-01";
export const RESEARCH_FACILITY_CODE = "PE-THESIS-FACILITY";
export const RESEARCH_COHORT_NAME = "ParkEase Thesis Minimum Controlled Scenarios v1";
export const ZERO_UUID = "00000000-0000-0000-0000-000000000000";

export type CandidateState = "S1" | "S2" | "S3" | "S4";
export type ScenarioCode = "THESIS-ALIGNED" | "THESIS-CONFLICT" | "THESIS-TEMPORAL" | "THESIS-INSUFFICIENT";
export type SourceCode = "CV" | "FIELD" | "VALIDATOR";
export type ExpectedQualification = "QUALIFIED" | "QUALIFIED_WITH_LIMITATIONS" | "NOT_QUALIFIED";

export interface ObservationFixture {
  source: SourceCode;
  state?: CandidateState;
  ageSeconds: number;
  producerConfidence?: number;
  uncertaintyValue?: number;
  normalizedStyle?: "STATE_STRING" | "STATE_OBJECT";
  claimType?: "CANDIDATE_STATE" | "OCCUPIED_QUANTITY";
  occupiedQuantity?: number;
  unit?: string;
  includeTarget?: boolean;
  withdrawBeforeQualification?: boolean;
  occlusion?: "LOW" | "MEDIUM" | "HIGH";
  expectedQualification: ExpectedQualification;
  validationForSource?: "CV";
}

export interface EpisodeExpectation {
  outcomeType: "ESTIMATE" | "SAFE_ABSTENTION";
  candidateState?: CandidateState;
  conflictExpected: boolean;
  temporalReductionExpected?: boolean;
  reasonAnyOf?: string[];
}

export interface ResearchEpisodeFixture {
  code: string;
  scenarioCode: ScenarioCode;
  title: string;
  referenceOffsetMinutes: number;
  occupancyCount?: number;
  occupancyRatio?: number;
  observations: ObservationFixture[];
  expected: EpisodeExpectation;
  learningSource?: boolean;
  prospectiveKnowledgeUse?: boolean;
}

export interface ResearchScenarioFixture {
  code: ScenarioCode;
  name: string;
  description: string;
  episodes: ResearchEpisodeFixture[];
}

const aligned: ResearchEpisodeFixture[] = [
  {
    code: "ALN-01",
    scenarioCode: "THESIS-ALIGNED",
    title: "Aligned S1 — low occupancy",
    referenceOffsetMinutes: 0,
    occupancyCount: 4,
    occupancyRatio: 0.20,
    observations: [
      { source: "CV", state: "S1", ageSeconds: 5, producerConfidence: 0.95, uncertaintyValue: 0.05, normalizedStyle: "STATE_OBJECT", occlusion: "LOW", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
      { source: "FIELD", state: "S1", ageSeconds: 7, producerConfidence: 0.90, uncertaintyValue: 0.05, normalizedStyle: "STATE_STRING", occlusion: "LOW", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
    ],
    expected: { outcomeType: "ESTIMATE", candidateState: "S1", conflictExpected: false },
  },
  {
    code: "ALN-02",
    scenarioCode: "THESIS-ALIGNED",
    title: "Aligned S2 — moderate occupancy",
    referenceOffsetMinutes: 1,
    occupancyCount: 10,
    occupancyRatio: 0.50,
    observations: [
      { source: "CV", state: "S2", ageSeconds: 4, producerConfidence: 0.94, uncertaintyValue: 0.05, normalizedStyle: "STATE_OBJECT", occlusion: "LOW", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
      { source: "FIELD", state: "S2", ageSeconds: 8, producerConfidence: 0.91, uncertaintyValue: 0.05, normalizedStyle: "STATE_STRING", occlusion: "LOW", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
    ],
    expected: { outcomeType: "ESTIMATE", candidateState: "S2", conflictExpected: false },
  },
  {
    code: "ALN-03",
    scenarioCode: "THESIS-ALIGNED",
    title: "Aligned S2 — upper S2 boundary",
    referenceOffsetMinutes: 2,
    occupancyCount: 17,
    occupancyRatio: 0.85,
    observations: [
      { source: "CV", state: "S2", ageSeconds: 5, producerConfidence: 0.93, uncertaintyValue: 0.04, normalizedStyle: "STATE_OBJECT", occlusion: "LOW", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
      { source: "FIELD", state: "S2", ageSeconds: 9, producerConfidence: 0.90, uncertaintyValue: 0.04, normalizedStyle: "STATE_STRING", occlusion: "LOW", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
    ],
    expected: { outcomeType: "ESTIMATE", candidateState: "S2", conflictExpected: false },
  },
  {
    code: "ALN-04",
    scenarioCode: "THESIS-ALIGNED",
    title: "Aligned S3 — almost full",
    referenceOffsetMinutes: 3,
    occupancyCount: 19,
    occupancyRatio: 0.95,
    observations: [
      { source: "CV", state: "S3", ageSeconds: 6, producerConfidence: 0.92, uncertaintyValue: 0.06, normalizedStyle: "STATE_OBJECT", occlusion: "LOW", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
      { source: "FIELD", state: "S3", ageSeconds: 9, producerConfidence: 0.90, uncertaintyValue: 0.06, normalizedStyle: "STATE_STRING", occlusion: "LOW", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
    ],
    expected: { outcomeType: "ESTIMATE", candidateState: "S3", conflictExpected: false },
  },
  {
    code: "ALN-05",
    scenarioCode: "THESIS-ALIGNED",
    title: "Aligned S4 — full capacity",
    referenceOffsetMinutes: 4,
    occupancyCount: 20,
    occupancyRatio: 1.00,
    observations: [
      { source: "CV", state: "S4", ageSeconds: 5, producerConfidence: 0.96, uncertaintyValue: 0.03, normalizedStyle: "STATE_OBJECT", occlusion: "LOW", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
      { source: "FIELD", state: "S4", ageSeconds: 8, producerConfidence: 0.92, uncertaintyValue: 0.03, normalizedStyle: "STATE_STRING", occlusion: "LOW", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
    ],
    expected: { outcomeType: "ESTIMATE", candidateState: "S4", conflictExpected: false },
  },
];

const conflict: ResearchEpisodeFixture[] = [
  {
    code: "CON-01",
    scenarioCode: "THESIS-CONFLICT",
    title: "Adjacent conflict with stronger CV support",
    referenceOffsetMinutes: 5,
    observations: [
      { source: "CV", state: "S2", ageSeconds: 5, producerConfidence: 0.94, uncertaintyValue: 0.05, normalizedStyle: "STATE_OBJECT", occlusion: "MEDIUM", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
      { source: "FIELD", state: "S3", ageSeconds: 7, producerConfidence: 0.78, uncertaintyValue: 0.40, normalizedStyle: "STATE_STRING", occlusion: "MEDIUM", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
    ],
    expected: { outcomeType: "ESTIMATE", candidateState: "S2", conflictExpected: true },
  },
  {
    code: "CON-02",
    scenarioCode: "THESIS-CONFLICT",
    title: "Moderate equal conflict causing Safe Abstention",
    referenceOffsetMinutes: 6,
    observations: [
      { source: "CV", state: "S1", ageSeconds: 5, producerConfidence: 0.90, uncertaintyValue: 0.05, normalizedStyle: "STATE_OBJECT", occlusion: "HIGH", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
      { source: "FIELD", state: "S3", ageSeconds: 6, producerConfidence: 0.90, uncertaintyValue: 0.05, normalizedStyle: "STATE_STRING", occlusion: "HIGH", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
      { source: "VALIDATOR", state: "S3", ageSeconds: 2, producerConfidence: 0.98, uncertaintyValue: 0.02, normalizedStyle: "STATE_STRING", occlusion: "HIGH", expectedQualification: "QUALIFIED_WITH_LIMITATIONS", validationForSource: "CV" },
    ],
    expected: { outcomeType: "SAFE_ABSTENTION", conflictExpected: true, reasonAnyOf: ["INSUFFICIENT_TOP_STATE_SUPPORT", "INSUFFICIENT_SUPPORT_MARGIN"] },
    learningSource: true,
  },
  {
    code: "CON-03",
    scenarioCode: "THESIS-CONFLICT",
    title: "Severe equal conflict causing Safe Abstention",
    referenceOffsetMinutes: 7,
    observations: [
      { source: "CV", state: "S1", ageSeconds: 4, producerConfidence: 0.91, uncertaintyValue: 0.05, normalizedStyle: "STATE_OBJECT", occlusion: "HIGH", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
      { source: "FIELD", state: "S4", ageSeconds: 7, producerConfidence: 0.92, uncertaintyValue: 0.05, normalizedStyle: "STATE_STRING", occlusion: "HIGH", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
      { source: "VALIDATOR", state: "S4", ageSeconds: 2, producerConfidence: 0.98, uncertaintyValue: 0.02, normalizedStyle: "STATE_STRING", occlusion: "HIGH", expectedQualification: "QUALIFIED_WITH_LIMITATIONS", validationForSource: "CV" },
    ],
    expected: { outcomeType: "SAFE_ABSTENTION", conflictExpected: true, reasonAnyOf: ["INSUFFICIENT_TOP_STATE_SUPPORT", "INSUFFICIENT_SUPPORT_MARGIN"] },
    learningSource: true,
  },
  {
    code: "CON-04",
    scenarioCode: "THESIS-CONFLICT",
    title: "Adjacent conflict with stronger field support",
    referenceOffsetMinutes: 8,
    observations: [
      { source: "CV", state: "S3", ageSeconds: 5, producerConfidence: 0.60, uncertaintyValue: 0.55, normalizedStyle: "STATE_OBJECT", occlusion: "HIGH", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
      { source: "FIELD", state: "S4", ageSeconds: 6, producerConfidence: 0.95, uncertaintyValue: 0.05, normalizedStyle: "STATE_STRING", occlusion: "HIGH", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
      { source: "VALIDATOR", state: "S4", ageSeconds: 2, producerConfidence: 0.98, uncertaintyValue: 0.02, normalizedStyle: "STATE_STRING", occlusion: "HIGH", expectedQualification: "QUALIFIED_WITH_LIMITATIONS", validationForSource: "CV" },
    ],
    expected: { outcomeType: "ESTIMATE", candidateState: "S4", conflictExpected: true },
    learningSource: true,
  },
  {
    code: "CON-05",
    scenarioCode: "THESIS-CONFLICT",
    title: "Prospective episode after Knowledge activation",
    referenceOffsetMinutes: 9,
    observations: [
      { source: "CV", state: "S2", ageSeconds: 5, producerConfidence: 0.92, uncertaintyValue: 0.05, normalizedStyle: "STATE_OBJECT", occlusion: "HIGH", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
      { source: "FIELD", state: "S4", ageSeconds: 7, producerConfidence: 0.72, uncertaintyValue: 0.65, normalizedStyle: "STATE_STRING", occlusion: "HIGH", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
    ],
    expected: { outcomeType: "ESTIMATE", candidateState: "S2", conflictExpected: true },
    prospectiveKnowledgeUse: true,
  },
];

const temporal: ResearchEpisodeFixture[] = [
  {
    code: "TMP-01",
    scenarioCode: "THESIS-TEMPORAL",
    title: "Fresh CV outweighs stale field Observation",
    referenceOffsetMinutes: 10,
    observations: [
      { source: "CV", state: "S2", ageSeconds: 5, producerConfidence: 0.94, uncertaintyValue: 0.05, normalizedStyle: "STATE_OBJECT", occlusion: "LOW", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
      { source: "FIELD", state: "S3", ageSeconds: 180, producerConfidence: 0.90, uncertaintyValue: 0.05, normalizedStyle: "STATE_STRING", occlusion: "LOW", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
    ],
    expected: { outcomeType: "ESTIMATE", candidateState: "S2", conflictExpected: true, temporalReductionExpected: true },
  },
  {
    code: "TMP-02",
    scenarioCode: "THESIS-TEMPORAL",
    title: "Fresh field Observation outweighs stale CV",
    referenceOffsetMinutes: 11,
    observations: [
      { source: "CV", state: "S1", ageSeconds: 180, producerConfidence: 0.93, uncertaintyValue: 0.05, normalizedStyle: "STATE_OBJECT", occlusion: "LOW", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
      { source: "FIELD", state: "S2", ageSeconds: 5, producerConfidence: 0.92, uncertaintyValue: 0.05, normalizedStyle: "STATE_STRING", occlusion: "LOW", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
    ],
    expected: { outcomeType: "ESTIMATE", candidateState: "S2", conflictExpected: true, temporalReductionExpected: true },
  },
  {
    code: "TMP-03",
    scenarioCode: "THESIS-TEMPORAL",
    title: "All Evidence stale",
    referenceOffsetMinutes: 12,
    observations: [
      { source: "CV", state: "S2", ageSeconds: 180, producerConfidence: 0.90, uncertaintyValue: 0.05, normalizedStyle: "STATE_OBJECT", occlusion: "LOW", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
      { source: "FIELD", state: "S3", ageSeconds: 190, producerConfidence: 0.90, uncertaintyValue: 0.05, normalizedStyle: "STATE_STRING", occlusion: "LOW", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
    ],
    expected: { outcomeType: "SAFE_ABSTENTION", conflictExpected: true, temporalReductionExpected: true, reasonAnyOf: ["INSUFFICIENT_TOTAL_EFFECTIVE_CONTRIBUTION"] },
  },
  {
    code: "TMP-04",
    scenarioCode: "THESIS-TEMPORAL",
    title: "Near-horizon CV has reduced contribution",
    referenceOffsetMinutes: 13,
    observations: [
      { source: "CV", state: "S2", ageSeconds: 110, producerConfidence: 0.88, uncertaintyValue: 0.10, normalizedStyle: "STATE_OBJECT", occlusion: "MEDIUM", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
      { source: "FIELD", state: "S3", ageSeconds: 5, producerConfidence: 0.94, uncertaintyValue: 0.05, normalizedStyle: "STATE_STRING", occlusion: "MEDIUM", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
    ],
    expected: { outcomeType: "ESTIMATE", candidateState: "S3", conflictExpected: true, temporalReductionExpected: true },
  },
  {
    code: "TMP-05",
    scenarioCode: "THESIS-TEMPORAL",
    title: "Fresh full-state CV outweighs stale field report",
    referenceOffsetMinutes: 14,
    observations: [
      { source: "CV", state: "S4", ageSeconds: 5, producerConfidence: 0.96, uncertaintyValue: 0.04, normalizedStyle: "STATE_OBJECT", occlusion: "LOW", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
      { source: "FIELD", state: "S2", ageSeconds: 180, producerConfidence: 0.85, uncertaintyValue: 0.08, normalizedStyle: "STATE_STRING", occlusion: "LOW", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
    ],
    expected: { outcomeType: "ESTIMATE", candidateState: "S4", conflictExpected: true, temporalReductionExpected: true },
  },
];

const insufficient: ResearchEpisodeFixture[] = [
  {
    code: "ABS-01",
    scenarioCode: "THESIS-INSUFFICIENT",
    title: "No Observation in the episode",
    referenceOffsetMinutes: 15,
    observations: [],
    expected: { outcomeType: "SAFE_ABSTENTION", conflictExpected: false, reasonAnyOf: ["NO_CURRENT_EVIDENCE"] },
  },
  {
    code: "ABS-02",
    scenarioCode: "THESIS-INSUFFICIENT",
    title: "Observation missing a resolvable target",
    referenceOffsetMinutes: 16,
    observations: [
      { source: "FIELD", state: "S2", ageSeconds: 5, producerConfidence: 0.80, uncertaintyValue: 0.05, normalizedStyle: "STATE_STRING", includeTarget: false, occlusion: "LOW", expectedQualification: "NOT_QUALIFIED" },
    ],
    expected: { outcomeType: "SAFE_ABSTENTION", conflictExpected: false, reasonAnyOf: ["NO_CURRENT_EVIDENCE"] },
  },
  {
    code: "ABS-03",
    scenarioCode: "THESIS-INSUFFICIENT",
    title: "Unsupported count unit prevents Evidence establishment",
    referenceOffsetMinutes: 17,
    observations: [
      { source: "FIELD", ageSeconds: 5, producerConfidence: 0.80, uncertaintyValue: 0.05, claimType: "OCCUPIED_QUANTITY", occupiedQuantity: 8, unit: "UNSUPPORTED_UNIT", includeTarget: true, occlusion: "LOW", expectedQualification: "NOT_QUALIFIED" },
    ],
    expected: { outcomeType: "SAFE_ABSTENTION", conflictExpected: false, reasonAnyOf: ["NO_CURRENT_EVIDENCE"] },
  },
  {
    code: "ABS-04",
    scenarioCode: "THESIS-INSUFFICIENT",
    title: "Single crowd/field Evidence cannot use fallback",
    referenceOffsetMinutes: 18,
    observations: [
      { source: "FIELD", state: "S2", ageSeconds: 5, producerConfidence: 0.90, uncertaintyValue: 0.05, normalizedStyle: "STATE_STRING", occlusion: "LOW", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
    ],
    expected: { outcomeType: "SAFE_ABSTENTION", conflictExpected: false, reasonAnyOf: ["INSUFFICIENT_INDEPENDENT_GROUPS", "SINGLE_SOURCE_FALLBACK_NOT_PERMITTED"] },
  },
  {
    code: "ABS-05",
    scenarioCode: "THESIS-INSUFFICIENT",
    title: "Single CV Evidence exceeds fallback maximum age",
    referenceOffsetMinutes: 19,
    observations: [
      { source: "CV", state: "S3", ageSeconds: 30, producerConfidence: 0.92, uncertaintyValue: 0.05, normalizedStyle: "STATE_OBJECT", occlusion: "LOW", expectedQualification: "QUALIFIED_WITH_LIMITATIONS" },
    ],
    expected: { outcomeType: "SAFE_ABSTENTION", conflictExpected: false, temporalReductionExpected: true, reasonAnyOf: ["INSUFFICIENT_INDEPENDENT_GROUPS", "SINGLE_SOURCE_REQUIREMENTS_NOT_MET"] },
  },
];

export const RESEARCH_SCENARIOS: ResearchScenarioFixture[] = [
  {
    code: "THESIS-ALIGNED",
    name: "Evidence memadai dan selaras",
    description: "Dua Observation operational yang qualified dan saling mendukung menghasilkan Substantive Estimate.",
    episodes: aligned,
  },
  {
    code: "THESIS-CONFLICT",
    name: "Conflict sederhana",
    description: "Perbedaan state antarsumber direkam sebagai Conflict dan outcome ditentukan melalui Evidential Sufficiency.",
    episodes: conflict,
  },
  {
    code: "THESIS-TEMPORAL",
    name: "Evidence stale atau tidak relevan secara temporal",
    description: "Represented time dan Evidence age mengurangi Effective Contribution serta dapat memicu Safe Abstention.",
    episodes: temporal,
  },
  {
    code: "THESIS-INSUFFICIENT",
    name: "Tidak ada Evidence yang memadai",
    description: "Sistem tidak memaksakan Candidate State dan menghasilkan Safe Abstention/Unavailable tanpa S5.",
    episodes: insufficient,
  },
];

export const ALL_RESEARCH_EPISODES = RESEARCH_SCENARIOS.flatMap((scenario) => scenario.episodes);

export function validateResearchFixtureCardinality(): void {
  if (RESEARCH_SCENARIOS.length !== 4) throw new Error("Exactly four thesis scenarios are required");
  if (ALL_RESEARCH_EPISODES.length !== 20) throw new Error("The minimum thesis fixture must contain exactly 20 Reasoning Episodes");
  for (const scenario of RESEARCH_SCENARIOS) {
    if (scenario.episodes.length !== 5) throw new Error(`${scenario.code} must contain exactly five episodes`);
  }
  for (const episode of ALL_RESEARCH_EPISODES) {
    if (episode.expected.candidateState === ("S5" as CandidateState)) throw new Error("S5 is prohibited");
  }
}
