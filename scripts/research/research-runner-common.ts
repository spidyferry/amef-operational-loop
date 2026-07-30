import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { Prisma } from "@prisma/client";

import {
  ALL_RESEARCH_EPISODES,
  RESEARCH_COHORT_NAME,
  RESEARCH_FACILITY_CODE,
  RESEARCH_SCENARIOS,
  RESEARCH_ZONE_STABLE_KEY,
  type CandidateState,
  type ResearchEpisodeFixture,
  type ScenarioCode,
} from "../../prisma/seeds/research/scenario-definitions";
import {
  RESEARCH_PURPOSE,
  episodeReferenceTime,
  prisma,
  sha256,
  writeResearchJson,
} from "./research-common";
import { EvaluationService } from "../../src/modules/evaluation/application/evaluation-service";
import { RelationAnalysisService } from "../../src/modules/evaluation-relations/application/relation-analysis-service";
import { ReasoningService } from "../../src/modules/reasoning/application/reasoning-service";
import { SufficiencyService } from "../../src/modules/reasoning/application/sufficiency-service";
import { OutcomeService } from "../../src/modules/reasoning/application/outcome-service";

const evaluationService = new EvaluationService(prisma);
const relationAnalysisService = new RelationAnalysisService(prisma);
const reasoningService = new ReasoningService(prisma);
const sufficiencyService = new SufficiencyService(prisma);
const outcomeService = new OutcomeService(prisma);

const RUNNER_VERSION = "parkease-thesis-transparent-operational-loop-v2.0.0";
const NON_CONFLICT_SEVERITIES = new Set(["NONE"]);

export type AssertionResult = {
  code: string;
  passed: boolean;
  expected: unknown;
  actual: unknown;
  message: string;
};

export type SelectedEvidenceResult = {
  evidenceId: string;
  observationId: string;
  qualificationRecordId: string;
  producerId: string;
  producerName: string;
  producerType: string;
  source: string;
  candidateState: string | null;
  representedTime: string;
  ageSeconds: number;
};

export type EvaluationItemResult = {
  evaluationResultId: string;
  evidenceId: string;
  source: string;
  candidateState: string | null;
  status: string;
  ageMilliseconds: number;
  freshnessValue: number;
  temporalRelevance: number;
  spatialRelevance: number;
  contextualReliability: number;
  uncertaintyAdjustment: number;
  potentialInfluence: number;
  reasons: string[];
};

export type ContributionResult = {
  evidenceId: string;
  source: string;
  candidateState: string | null;
  potentialInfluence: number;
  dependencyAdjustment: number;
  redundancyAdjustment: number;
  conflictAdjustment: number;
  coverageAdjustment: number;
  effectiveContribution: number;
  reasons: string[];
};

export type ConflictResult = {
  conflictRelationId: string;
  leftEvidenceId: string;
  rightEvidenceId: string;
  leftState: string | null;
  rightState: string | null;
  ordinalDistance: number | null;
  severity: string;
};

export type TraceabilityResult = {
  complete: boolean;
  outcomeId: string | null;
  officialOutcomeId: string | null;
  reasoningEpisodeId: string | null;
  evaluationContextId: string | null;
  configurationBundleId: string | null;
  evidenceExpected: number;
  evidenceInBasis: number;
  evaluationResultCount: number;
  membershipCount: number;
  observationCount: number;
  producerCount: number;
  missingLinks: string[];
};

export type EpisodeRunResult = {
  schemaVersion: 1;
  runnerVersion: string;
  runLabel: string;
  goldenScenarioRunId: string;
  reused: boolean;
  scenarioCode: ScenarioCode;
  scenarioName: string;
  episodeCode: string;
  episodeTitle: string;
  referenceTime: string;
  expected: {
    outcomeType: "ESTIMATE" | "SAFE_ABSTENTION";
    candidateState: CandidateState | null;
    conflictExpected: boolean;
    temporalReductionExpected: boolean;
    reasonAnyOf: string[];
  };
  input: {
    selectedEvidenceCount: number;
    selectedEvidence: SelectedEvidenceResult[];
  };
  evaluation: {
    contextId: string | null;
    contextStatus: string | null;
    items: EvaluationItemResult[];
  };
  relations: {
    comparabilityCount: number;
    conflictCount: number;
    conflictDetected: boolean;
    conflicts: ConflictResult[];
    dependencyCount: number;
  };
  reasoning: {
    episodeId: string | null;
    status: string | null;
    basisSnapshotId: string | null;
    aggregateSupport: Record<string, number>;
    normalizedSupport: Record<string, number>;
    totalEffectiveContribution: number;
    informationGroupCount: number;
    supportMargin: number | null;
    normalizedEntropy: number | null;
    topState: string | null;
    contributions: ContributionResult[];
  };
  sufficiency: {
    resultId: string | null;
    outcome: string | null;
    assessmentPath: string | null;
    reasons: string[];
    limitations: string[];
    criteria: Array<{
      code: string;
      passed: boolean;
      hardFail: boolean;
      reasonCode: string | null;
      threshold: unknown;
      actualValue: unknown;
    }>;
  };
  outcome: {
    type: "ESTIMATE" | "SAFE_ABSTENTION" | "TECHNICAL_ERROR";
    id: string | null;
    officialOutcomeId: string | null;
    candidateState: string | null;
    reasonCodes: string[];
    presentationLabel: string | null;
  };
  traceability: TraceabilityResult;
  assertions: AssertionResult[];
  passed: boolean;
  technicalError: string | null;
  completedAt: string;
};

export type ResearchRuntimeBaseline = {
  tenantId: string;
  facilityId: string;
  zoneId: string;
  zoneVersionId: string;
  researcherUserId: string;
  baseTime: Date;
  configurationFreezeTime: string | null;
  scenarioVersionIds: Record<ScenarioCode, string>;
};

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as Record<string, unknown>;
}

function numberOrNull(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function jsonSafe(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(
    JSON.stringify(value, (_key, item: unknown) => {
      if (typeof item === "bigint") return item.toString();
      if (item instanceof Date) return item.toISOString();
      if (item && typeof item === "object" && "toNumber" in item && typeof (item as { toNumber?: unknown }).toNumber === "function") {
        return (item as { toNumber: () => number }).toNumber();
      }
      return item;
    }),
  ) as Prisma.InputJsonValue;
}

function stateFromValue(value: unknown): string | null {
  if (typeof value === "string") return value;
  const object = record(value);
  const candidate = object.state ?? object.value;
  return typeof candidate === "string" ? candidate : null;
}

function sourceFromObservation(value: unknown, producerType: string): string {
  const source = record(value).source;
  return typeof source === "string" ? source : producerType;
}

function stateOrdinal(value: string | null): number | null {
  if (!value) return null;
  const ordinal: Record<string, number> = { S1: 1, S2: 2, S3: 3, S4: 4 };
  return ordinal[value] ?? null;
}

function ordinalDistance(left: string | null, right: string | null): number | null {
  const a = stateOrdinal(left);
  const b = stateOrdinal(right);
  return a === null || b === null ? null : Math.abs(a - b);
}

function runLabel(): string {
  return (process.env.RESEARCH_RUN_LABEL ?? "minimum-core-lifecycle-v1").trim();
}

function forceRerun(): boolean {
  return process.env.RESEARCH_FORCE_RERUN === "true";
}

export async function loadResearchRuntimeBaseline(): Promise<ResearchRuntimeBaseline> {
  const tenant = await prisma.tenant.findUnique({ where: { slug: "demo" } });
  if (!tenant) throw new Error("Demo tenant not found. Run the normal seed first.");

  const researcherEmail = (process.env.SEED_RESEARCHER_EMAIL ?? "researcher@parkease.local").toLowerCase().trim();
  const researcher = await prisma.user.findUnique({
    where: {
      tenantId_email: {
        tenantId: tenant.id,
        email: researcherEmail,
      },
    },
  });

  if (!researcher) {
    throw new Error(`Researcher user not found: ${researcherEmail}`);
  }

  if (
    researcher.status.toLowerCase() !== "active" ||
    researcher.disabledAt !== null
  ) {
    throw new Error(
      `Researcher user is not active: ${researcherEmail} ` +
      `(status=${researcher.status}, disabledAt=${researcher.disabledAt?.toISOString() ?? "null"})`,
    );
  }

  const facility = await prisma.facility.findUnique({
    where: { tenantId_code: { tenantId: tenant.id, code: RESEARCH_FACILITY_CODE } },
  });
  if (!facility) throw new Error("Research facility not found. Run db:seed:research first.");

  const zone = await prisma.parkingZone.findUnique({
    where: { facilityId_stableKey: { facilityId: facility.id, stableKey: RESEARCH_ZONE_STABLE_KEY } },
  });
  if (!zone) throw new Error("Research zone not found. Run db:seed:research first.");

  const cohort = await prisma.researchCohort.findFirst({
    where: { tenantId: tenant.id, name: RESEARCH_COHORT_NAME },
    orderBy: { createdAt: "desc" },
  });
  if (!cohort) throw new Error("Research cohort not found. Run db:seed:research first.");

  const definition = record(cohort.definition);
  const rawBaseTime = definition.baseTime;
  if (typeof rawBaseTime !== "string") throw new Error("Research cohort does not contain a valid baseTime.");
  const baseTime = new Date(rawBaseTime);
  if (Number.isNaN(baseTime.getTime())) throw new Error(`Invalid cohort baseTime: ${rawBaseTime}`);

  const zoneVersion = await prisma.zoneVersion.findFirst({
    where: {
      zoneId: zone.id,
      lifecycle: "ACTIVE",
      effectiveFrom: { lte: baseTime },
      OR: [{ effectiveUntil: null }, { effectiveUntil: { gt: baseTime } }],
    },
    orderBy: { effectiveFrom: "desc" },
  });
  if (!zoneVersion) throw new Error("No active research ZoneVersion exists at the cohort base time.");

  const scenarioVersionIds = {} as Record<ScenarioCode, string>;
  for (const scenario of RESEARCH_SCENARIOS) {
    const row = await prisma.goldenScenario.findUnique({
      where: { code: scenario.code },
      include: { versions: { orderBy: { version: "desc" }, take: 1 } },
    });
    const version = row?.versions[0];
    if (!version) throw new Error(`Golden Scenario version not found: ${scenario.code}`);
    scenarioVersionIds[scenario.code] = version.id;
  }

  return {
    tenantId: tenant.id,
    facilityId: facility.id,
    zoneId: zone.id,
    zoneVersionId: zoneVersion.id,
    researcherUserId: researcher.id,
    baseTime,
    configurationFreezeTime: typeof definition.configurationFreezeTime === "string" ? definition.configurationFreezeTime : null,
    scenarioVersionIds,
  };
}

async function selectEpisodeEvidence(
  baseline: ResearchRuntimeBaseline,
  episode: ResearchEpisodeFixture,
): Promise<Array<{
  id: string;
  observationId: string;
  qualificationRecordId: string;
  representedTime: Date;
  normalizedValue: unknown;
  producerId: string;
  producer: { name: string; producerType: string };
  observation: { originalRepresentation: unknown };
}>> {
  return prisma.evidence.findMany({
    where: {
      tenantId: baseline.tenantId,
      purpose: RESEARCH_PURPOSE,
      lifecycle: "ESTABLISHED",
      observation: { is: { correlationId: `thesis:${episode.code}` } },
    },
    select: {
      id: true,
      observationId: true,
      qualificationRecordId: true,
      representedTime: true,
      normalizedValue: true,
      producerId: true,
      producer: { select: { name: true, producerType: true } },
      observation: { select: { originalRepresentation: true } },
    },
    orderBy: [{ representedTime: "asc" }, { id: "asc" }],
  });
}

function expectedOperationalEvidenceCount(episode: ResearchEpisodeFixture): number {
  return episode.observations.filter(
    (item) => item.source !== "VALIDATOR" && item.expectedQualification !== "NOT_QUALIFIED",
  ).length;
}

async function prepareGoldenRun(
  baseline: ResearchRuntimeBaseline,
  episode: ResearchEpisodeFixture,
): Promise<{ id: string; reuse: EpisodeRunResult | null }> {
  const label = runLabel();
  const idempotencyKey = `thesis:${label}:${baseline.baseTime.toISOString()}:${episode.code}`;
  let run = await prisma.goldenScenarioRun.findUnique({
    where: { tenantId_idempotencyKey: { tenantId: baseline.tenantId, idempotencyKey } },
  });

  if (run && !forceRerun() && (run.status === "PASSED" || run.status === "FAILED") && run.result) {
    return { id: run.id, reuse: run.result as unknown as EpisodeRunResult };
  }

  if (!run) {
    run = await prisma.goldenScenarioRun.create({
      data: {
        tenantId: baseline.tenantId,
        scenarioVersionId: baseline.scenarioVersionIds[episode.scenarioCode],
        status: "RUNNING",
        isolatedNamespace: `thesis-${label}-${episode.code}`.replace(/[^a-zA-Z0-9._-]/g, "-"),
        idempotencyKey,
        startedAt: new Date(),
        requestedBy: baseline.researcherUserId,
      },
    });
  } else {
    await prisma.goldenScenarioStepResult.deleteMany({ where: { runId: run.id } });
    run = await prisma.goldenScenarioRun.update({
      where: { id: run.id },
      data: { status: "RUNNING", result: Prisma.DbNull, startedAt: new Date(), completedAt: null },
    });
  }

  return { id: run.id, reuse: null };
}

async function collectEpisodeResult(
  runId: string,
  baseline: ResearchRuntimeBaseline,
  episode: ResearchEpisodeFixture,
  selected: Awaited<ReturnType<typeof selectEpisodeEvidence>>,
  evaluationContextId: string,
  reasoningEpisodeId: string,
): Promise<EpisodeRunResult> {
  const detail = await prisma.reasoningEpisode.findUnique({
    where: { id: reasoningEpisodeId },
    include: {
      basisSnapshot: true,
      memberships: { include: { evaluationResult: true, evidence: { include: { observation: true, producer: true } } } },
      dependencyGroups: true,
      contributions: true,
      aggregateSupports: true,
      normalizedSupports: true,
      diagnostics: true,
      sufficiencyResult: {
        include: { criteria: { orderBy: { criterionCode: "asc" } }, reasons: true, singleSourceFallback: true },
      },
      officialOutcome: { include: { estimate: true, safeAbstention: true } },
      configurationBundle: true,
      evaluationContext: {
        include: {
          results: {
            include: { evidence: { include: { observation: true, producer: true } } },
            orderBy: { evidenceId: "asc" },
          },
        },
      },
    },
  });
  if (!detail) throw new Error(`Reasoning episode disappeared: ${reasoningEpisodeId}`);

  const conflicts = await prisma.conflictRelation.findMany({
    where: { contextId: evaluationContextId },
    orderBy: [{ severity: "desc" }, { establishedAt: "asc" }],
  });
  const comparabilityCount = await prisma.comparabilityAssessment.count({ where: { contextId: evaluationContextId } });
  const dependencyCount = await prisma.dependencyRelation.count({ where: { contextId: evaluationContextId } });

  const referenceTime = episodeReferenceTime(baseline.baseTime, episode);
  const selectedEvidence: SelectedEvidenceResult[] = selected.map((item) => ({
    evidenceId: item.id,
    observationId: item.observationId,
    qualificationRecordId: item.qualificationRecordId,
    producerId: item.producerId,
    producerName: item.producer.name,
    producerType: item.producer.producerType,
    source: sourceFromObservation(item.observation.originalRepresentation, item.producer.producerType),
    candidateState: stateFromValue(item.normalizedValue),
    representedTime: item.representedTime.toISOString(),
    ageSeconds: (referenceTime.getTime() - item.representedTime.getTime()) / 1000,
  }));
  const selectedById = new Map<string, SelectedEvidenceResult>(
    selectedEvidence.map((item) => [item.evidenceId, item] as const),
  );

  const evaluationItems: EvaluationItemResult[] = (detail.evaluationContext?.results ?? []).map((item) => {
    const source = sourceFromObservation(item.evidence.observation.originalRepresentation, item.evidence.producer.producerType);
    return {
      evaluationResultId: item.id,
      evidenceId: item.evidenceId,
      source,
      candidateState: stateFromValue(item.evidence.normalizedValue),
      status: item.status,
      ageMilliseconds: Number(item.ageMilliseconds),
      freshnessValue: Number(item.freshnessValue),
      temporalRelevance: Number(item.temporalRelevance),
      spatialRelevance: Number(item.spatialRelevance),
      contextualReliability: Number(item.contextualReliability),
      uncertaintyAdjustment: Number(item.uncertaintyAdjustment),
      potentialInfluence: Number(item.potentialInfluence),
      reasons: item.reasons,
    };
  });

  const conflictRows: ConflictResult[] = conflicts.map((item) => {
    const left = selectedById.get(item.leftEvidenceId)?.candidateState ?? null;
    const right = selectedById.get(item.rightEvidenceId)?.candidateState ?? null;
    return {
      conflictRelationId: item.id,
      leftEvidenceId: item.leftEvidenceId,
      rightEvidenceId: item.rightEvidenceId,
      leftState: left,
      rightState: right,
      ordinalDistance: ordinalDistance(left, right),
      severity: item.severity,
    };
  });
  const conflictDetected = conflictRows.some((item) => !NON_CONFLICT_SEVERITIES.has(item.severity));

  const contributionRows: ContributionResult[] = detail.contributions.map((item) => ({
    evidenceId: item.evidenceId,
    source: selectedById.get(item.evidenceId)?.source ?? "UNKNOWN",
    candidateState: selectedById.get(item.evidenceId)?.candidateState ?? null,
    potentialInfluence: Number(item.potentialInfluence),
    dependencyAdjustment: Number(item.dependencyAdjustment),
    redundancyAdjustment: Number(item.redundancyAdjustment),
    conflictAdjustment: Number(item.conflictAdjustment),
    coverageAdjustment: Number(item.coverageAdjustment),
    effectiveContribution: Number(item.finalValue),
    reasons: item.reasons,
  }));

  const aggregateSupport = Object.fromEntries(detail.aggregateSupports.map((item) => [item.state, Number(item.value)]));
  const normalizedSupport = Object.fromEntries(detail.normalizedSupports.map((item) => [item.state, Number(item.value)]));
  const diagnostic = (code: string): unknown => detail.diagnostics.find((item) => item.code === code)?.value ?? null;
  const topStateRaw = diagnostic("TOP_STATE");
  const topState = typeof topStateRaw === "string" ? topStateRaw : null;

  const sufficiency = detail.sufficiencyResult;
  const official = detail.officialOutcome;
  const estimate = official?.estimate ?? null;
  const safe = official?.safeAbstention ?? null;
  const actualType: "ESTIMATE" | "SAFE_ABSTENTION" | "TECHNICAL_ERROR" =
    official?.outcomeType === "ESTIMATE" ? "ESTIMATE" : official?.outcomeType === "SAFE_ABSTENTION" ? "SAFE_ABSTENTION" : "TECHNICAL_ERROR";
  const actualState = estimate?.candidateState ?? null;
  const reasonCodes = safe?.insufficiencyReasons ?? sufficiency?.reasons.map((item) => item.code) ?? [];

  const basisEvidence = new Set(detail.basisSnapshot?.evidenceIds ?? []);
  const basisEvaluation = new Set(detail.basisSnapshot?.evaluationResultIds ?? []);
  const membershipByEvidence = new Map<string, (typeof detail.memberships)[number]>(
    detail.memberships.map((item) => [item.evidenceId, item] as const),
  );
  const missingLinks: string[] = [];
  if (!official) missingLinks.push("OFFICIAL_OUTCOME");
  if (!detail.basisSnapshot) missingLinks.push("REASONING_BASIS_SNAPSHOT");
  if (!detail.evaluationContext) missingLinks.push("EVALUATION_CONTEXT");
  if (!detail.configurationBundle) missingLinks.push("CONFIGURATION_BUNDLE");

  for (const item of selected) {
    const membership = membershipByEvidence.get(item.id);
    if (!membership) missingLinks.push(`MEMBERSHIP:${item.id}`);
    if (!basisEvidence.has(item.id)) missingLinks.push(`BASIS_EVIDENCE:${item.id}`);
    if (!membership?.evaluationResultId) missingLinks.push(`EVALUATION_RESULT:${item.id}`);
    if (membership?.evaluationResultId && !basisEvaluation.has(membership.evaluationResultId)) {
      missingLinks.push(`BASIS_EVALUATION_RESULT:${membership.evaluationResultId}`);
    }
    if (!item.observationId) missingLinks.push(`OBSERVATION:${item.id}`);
    if (!item.producerId) missingLinks.push(`PRODUCER:${item.id}`);
    if (!item.qualificationRecordId) missingLinks.push(`QUALIFICATION_RECORD:${item.id}`);
  }

  if (selected.length === 0) {
    if ((detail.evaluationContext?.results.length ?? 0) !== 0) missingLinks.push("EMPTY_BASIS_HAS_EVALUATION_RESULTS");
    if (detail.memberships.length !== 0) missingLinks.push("EMPTY_BASIS_HAS_MEMBERSHIPS");
    if ((detail.basisSnapshot?.evidenceIds.length ?? 0) !== 0) missingLinks.push("EMPTY_BASIS_HAS_EVIDENCE");
  }

  const traceability: TraceabilityResult = {
    complete: missingLinks.length === 0,
    outcomeId: estimate?.id ?? safe?.id ?? null,
    officialOutcomeId: official?.id ?? null,
    reasoningEpisodeId: detail.id,
    evaluationContextId: detail.evaluationContextId,
    configurationBundleId: detail.configurationBundleId,
    evidenceExpected: selected.length,
    evidenceInBasis: detail.basisSnapshot?.evidenceIds.length ?? 0,
    evaluationResultCount: detail.evaluationContext?.results.length ?? 0,
    membershipCount: detail.memberships.length,
    observationCount: selected.filter((item) => Boolean(item.observationId)).length,
    producerCount: selected.filter((item) => Boolean(item.producerId)).length,
    missingLinks,
  };

  const expected = {
    outcomeType: episode.expected.outcomeType,
    candidateState: episode.expected.candidateState ?? null,
    conflictExpected: episode.expected.conflictExpected,
    temporalReductionExpected: episode.expected.temporalReductionExpected ?? false,
    reasonAnyOf: episode.expected.reasonAnyOf ?? [],
  };
  const expectedEvidenceCount = expectedOperationalEvidenceCount(episode);
  const temporalReductionObserved = evaluationItems.some(
    (item) => item.freshnessValue < 0.999999 || item.temporalRelevance < 0.999999,
  );
  const reasonMatched = expected.reasonAnyOf.length === 0 || expected.reasonAnyOf.some((reason) => reasonCodes.includes(reason));

  const assertions: AssertionResult[] = [
    {
      code: "INPUT_EVIDENCE_COUNT",
      passed: selected.length === expectedEvidenceCount,
      expected: expectedEvidenceCount,
      actual: selected.length,
      message: "Operational Evidence count must match the pre-registered fixture.",
    },
    {
      code: "EVALUATION_CARDINALITY",
      passed: evaluationItems.length === selected.length,
      expected: selected.length,
      actual: evaluationItems.length,
      message: "Every selected Evidence item must have exactly one Evaluation Result.",
    },
    {
      code: "CONFLICT_BEHAVIOR",
      passed: conflictDetected === expected.conflictExpected,
      expected: expected.conflictExpected,
      actual: conflictDetected,
      message: "Conflict detection must match the pre-registered scenario expectation.",
    },
    {
      code: "TEMPORAL_REDUCTION",
      passed: !expected.temporalReductionExpected || temporalReductionObserved,
      expected: expected.temporalReductionExpected,
      actual: temporalReductionObserved,
      message: "Temporal scenarios must show reduced Freshness or temporal relevance.",
    },
    {
      code: "OUTCOME_TYPE",
      passed: actualType === expected.outcomeType,
      expected: expected.outcomeType,
      actual: actualType,
      message: "Actual operational outcome type must match the pre-registered expectation.",
    },
    {
      code: "CANDIDATE_STATE",
      passed: expected.outcomeType !== "ESTIMATE" || actualState === expected.candidateState,
      expected: expected.candidateState,
      actual: actualState,
      message: "Substantive Estimate Candidate State must match the pre-registered expectation.",
    },
    {
      code: "SAFE_ABSTENTION_REASON",
      passed: expected.outcomeType !== "SAFE_ABSTENTION" || reasonMatched,
      expected: expected.reasonAnyOf,
      actual: reasonCodes,
      message: "Safe Abstention must contain at least one pre-registered acceptable reason code.",
    },
    {
      code: "UNAVAILABLE_NOT_S5",
      passed: actualType !== "SAFE_ABSTENTION" || actualState === null,
      expected: null,
      actual: actualState,
      message: "Safe Abstention/Unavailable must not be represented as Candidate State S5.",
    },
    {
      code: "TRACEABILITY_COMPLETE",
      passed: traceability.complete,
      expected: true,
      actual: traceability.complete,
      message: "Outcome lineage must reconstruct through Reasoning, Evaluation, Evidence, Observation, and Producer.",
    },
  ];

  return {
    schemaVersion: 1,
    runnerVersion: RUNNER_VERSION,
    runLabel: runLabel(),
    goldenScenarioRunId: runId,
    reused: false,
    scenarioCode: episode.scenarioCode,
    scenarioName: RESEARCH_SCENARIOS.find((item) => item.code === episode.scenarioCode)?.name ?? episode.scenarioCode,
    episodeCode: episode.code,
    episodeTitle: episode.title,
    referenceTime: referenceTime.toISOString(),
    expected,
    input: { selectedEvidenceCount: selected.length, selectedEvidence },
    evaluation: {
      contextId: detail.evaluationContextId,
      contextStatus: detail.evaluationContext?.status ?? null,
      items: evaluationItems,
    },
    relations: {
      comparabilityCount,
      conflictCount: conflictRows.length,
      conflictDetected,
      conflicts: conflictRows,
      dependencyCount,
    },
    reasoning: {
      episodeId: detail.id,
      status: detail.status,
      basisSnapshotId: detail.basisSnapshot?.id ?? null,
      aggregateSupport,
      normalizedSupport,
      totalEffectiveContribution: detail.contributions.reduce((sum, item) => sum + Number(item.finalValue), 0),
      informationGroupCount: detail.dependencyGroups.length,
      supportMargin: numberOrNull(diagnostic("SUPPORT_MARGIN")),
      normalizedEntropy: numberOrNull(diagnostic("NORMALIZED_ENTROPY")),
      topState,
      contributions: contributionRows,
    },
    sufficiency: {
      resultId: sufficiency?.id ?? null,
      outcome: sufficiency?.outcome ?? null,
      assessmentPath: sufficiency?.assessmentPath ?? null,
      reasons: sufficiency?.reasons.map((item) => item.code) ?? [],
      limitations: sufficiency?.limitations ?? [],
      criteria: sufficiency?.criteria.map((item) => ({
        code: item.criterionCode,
        passed: item.passed,
        hardFail: item.hardFail,
        reasonCode: item.reasonCode,
        threshold: item.threshold,
        actualValue: item.actualValue,
      })) ?? [],
    },
    outcome: {
      type: actualType,
      id: estimate?.id ?? safe?.id ?? null,
      officialOutcomeId: official?.id ?? null,
      candidateState: actualState,
      reasonCodes,
      presentationLabel: actualType === "SAFE_ABSTENTION" ? "Unavailable" : null,
    },
    traceability,
    assertions,
    passed: assertions.every((item) => item.passed),
    technicalError: null,
    completedAt: new Date().toISOString(),
  };
}

function technicalErrorResult(
  runId: string,
  episode: ResearchEpisodeFixture,
  baseline: ResearchRuntimeBaseline,
  error: unknown,
): EpisodeRunResult {
  const message = error instanceof Error ? error.message : String(error);
  return {
    schemaVersion: 1,
    runnerVersion: RUNNER_VERSION,
    runLabel: runLabel(),
    goldenScenarioRunId: runId,
    reused: false,
    scenarioCode: episode.scenarioCode,
    scenarioName: RESEARCH_SCENARIOS.find((item) => item.code === episode.scenarioCode)?.name ?? episode.scenarioCode,
    episodeCode: episode.code,
    episodeTitle: episode.title,
    referenceTime: episodeReferenceTime(baseline.baseTime, episode).toISOString(),
    expected: {
      outcomeType: episode.expected.outcomeType,
      candidateState: episode.expected.candidateState ?? null,
      conflictExpected: episode.expected.conflictExpected,
      temporalReductionExpected: episode.expected.temporalReductionExpected ?? false,
      reasonAnyOf: episode.expected.reasonAnyOf ?? [],
    },
    input: { selectedEvidenceCount: 0, selectedEvidence: [] },
    evaluation: { contextId: null, contextStatus: null, items: [] },
    relations: { comparabilityCount: 0, conflictCount: 0, conflictDetected: false, conflicts: [], dependencyCount: 0 },
    reasoning: {
      episodeId: null,
      status: "FAILED_TECHNICALLY",
      basisSnapshotId: null,
      aggregateSupport: {},
      normalizedSupport: {},
      totalEffectiveContribution: 0,
      informationGroupCount: 0,
      supportMargin: null,
      normalizedEntropy: null,
      topState: null,
      contributions: [],
    },
    sufficiency: { resultId: null, outcome: null, assessmentPath: null, reasons: [], limitations: [], criteria: [] },
    outcome: { type: "TECHNICAL_ERROR", id: null, officialOutcomeId: null, candidateState: null, reasonCodes: [], presentationLabel: null },
    traceability: {
      complete: false,
      outcomeId: null,
      officialOutcomeId: null,
      reasoningEpisodeId: null,
      evaluationContextId: null,
      configurationBundleId: null,
      evidenceExpected: expectedOperationalEvidenceCount(episode),
      evidenceInBasis: 0,
      evaluationResultCount: 0,
      membershipCount: 0,
      observationCount: 0,
      producerCount: 0,
      missingLinks: ["TECHNICAL_ERROR"],
    },
    assertions: [{ code: "TECHNICAL_EXECUTION", passed: false, expected: "COMPLETED", actual: message, message }],
    passed: false,
    technicalError: message,
    completedAt: new Date().toISOString(),
  };
}

async function persistGoldenRun(result: EpisodeRunResult): Promise<void> {
  const stepData: Array<{ code: string; assertionCodes: string[] }> = [
    { code: "EVIDENCE_SELECTION", assertionCodes: ["INPUT_EVIDENCE_COUNT"] },
    { code: "EVALUATION", assertionCodes: ["EVALUATION_CARDINALITY", "TEMPORAL_REDUCTION"] },
    { code: "RELATION_ANALYSIS", assertionCodes: ["CONFLICT_BEHAVIOR"] },
    { code: "REASONING_AND_SUFFICIENCY", assertionCodes: ["SAFE_ABSTENTION_REASON"] },
    { code: "OFFICIAL_OUTCOME", assertionCodes: ["OUTCOME_TYPE", "CANDIDATE_STATE", "UNAVAILABLE_NOT_S5"] },
    { code: "TRACEABILITY_AUDIT", assertionCodes: ["TRACEABILITY_COMPLETE"] },
  ];

  await prisma.$transaction(async (tx) => {
    await tx.goldenScenarioStepResult.deleteMany({ where: { runId: result.goldenScenarioRunId } });
    for (let index = 0; index < stepData.length; index += 1) {
      const step = stepData[index];
      if (!step) continue;
      const assertions = result.assertions.filter((item) => step.assertionCodes.includes(item.code));
      const passed = assertions.length > 0 && assertions.every((item) => item.passed);
      await tx.goldenScenarioStepResult.create({
        data: {
          runId: result.goldenScenarioRunId,
          ordinal: index + 1,
          stepCode: step.code,
          outcome: result.technicalError ? "ERROR" : passed ? "PASS" : "FAIL",
          actual: jsonSafe(assertions.map((item) => ({ code: item.code, value: item.actual, passed: item.passed }))),
          expected: jsonSafe(assertions.map((item) => ({ code: item.code, value: item.expected }))),
          message: result.technicalError ?? (passed ? `${step.code} passed` : `${step.code} failed`),
        },
      });
    }
    await tx.goldenScenarioRun.update({
      where: { id: result.goldenScenarioRunId },
      data: {
        status: result.technicalError ? "ERROR" : result.passed ? "PASSED" : "FAILED",
        result: jsonSafe(result),
        completedAt: new Date(),
      },
    });
  });
}

export async function executeResearchEpisode(
  baseline: ResearchRuntimeBaseline,
  episode: ResearchEpisodeFixture,
): Promise<EpisodeRunResult> {
  const prepared = await prepareGoldenRun(baseline, episode);
  if (prepared.reuse) return { ...prepared.reuse, reused: true };

  try {
    const selected = await selectEpisodeEvidence(baseline, episode);
    const evidenceIds = selected.map((item) => item.id);
    const referenceTime = episodeReferenceTime(baseline.baseTime, episode);
    const correlationId = `thesis-run:${runLabel()}:${episode.code}:${prepared.id}`;

    const context = await evaluationService.createContext(
      {
        facilityId: baseline.facilityId,
        zoneId: baseline.zoneId,
        zoneVersionId: baseline.zoneVersionId,
        purpose: RESEARCH_PURPOSE,
        referenceTime: referenceTime.toISOString(),
        evidenceIds,
        currentContextSnapshot: {
          controlledResearch: true,
          scenarioCode: episode.scenarioCode,
          episodeCode: episode.code,
          goldenScenarioRunId: prepared.id,
          evidenceIds,
          operationalMode: "OPEN",
        },
      },
      {
        tenantId: baseline.tenantId,
        actorUserId: baseline.researcherUserId,
        correlationId,
        causationId: prepared.id,
      },
    );

    // Passing [] explicitly is intentional. The patched EvaluationService must
    // preserve an empty Evidence basis instead of evaluating every tenant item.
    await evaluationService.execute(context.id, baseline.tenantId, evidenceIds);
    await relationAnalysisService.analyse(context.id, baseline.tenantId);

    const reasoning = await reasoningService.create(
      {
        facilityId: baseline.facilityId,
        zoneId: baseline.zoneId,
        zoneVersionId: baseline.zoneVersionId,
        purpose: RESEARCH_PURPOSE,
        referenceTime: referenceTime.toISOString(),
        evaluationContextId: context.id,
      },
      {
        tenantId: baseline.tenantId,
        actorUserId: baseline.researcherUserId,
        correlationId,
        causationId: context.id,
      },
    );

    await reasoningService.assemble(reasoning.id, baseline.tenantId);
    await reasoningService.freeze(reasoning.id, baseline.tenantId);
    await reasoningService.calculate(reasoning.id, baseline.tenantId);
    await sufficiencyService.assess(reasoning.id, baseline.tenantId);
    await outcomeService.complete(reasoning.id, baseline.tenantId);

    const result = await collectEpisodeResult(prepared.id, baseline, episode, selected, context.id, reasoning.id);
    await persistGoldenRun(result);
    return result;
  } catch (error) {
    const result = technicalErrorResult(prepared.id, episode, baseline, error);
    await persistGoldenRun(result);
    return result;
  }
}

function csvEscape(value: unknown): string {
  if (value === null || value === undefined) return "";
  const text = typeof value === "string" ? value : JSON.stringify(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

async function writeCsv(fileName: string, headers: string[], rows: Array<Record<string, unknown>>): Promise<string> {
  const outputDir = path.resolve(process.cwd(), process.env.RESEARCH_OUTPUT_DIR ?? "research-output");
  await mkdir(outputDir, { recursive: true });
  const body = [headers.join(","), ...rows.map((row) => headers.map((header) => csvEscape(row[header])).join(","))].join("\n");
  const outputPath = path.join(outputDir, fileName);
  await writeFile(outputPath, `${body}\n`, "utf8");
  return outputPath;
}

async function writeResearchText(fileName: string, content: string): Promise<string> {
  const outputDir = path.resolve(process.cwd(), process.env.RESEARCH_OUTPUT_DIR ?? "research-output");
  await mkdir(outputDir, { recursive: true });
  const outputPath = path.join(outputDir, fileName);
  await writeFile(outputPath, content.endsWith("\n") ? content : `${content}\n`, "utf8");
  return outputPath;
}

function fmt(value: number | null | undefined, digits = 6): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return value.toFixed(digits).replace(/0+$/, "").replace(/\.$/, "");
}

function buildReasoningReport(results: EpisodeRunResult[]): string {
  const lines: string[] = [
    "# Transparent Operational Loop Reasoning Report",
    "",
    `Runner: ${RUNNER_VERSION}`,
    "",
    "This report exposes the complete calculation path from Evidence evaluation to Estimate or Safe Abstention. Scenario pass/fail is secondary; the primary evidence is the recorded calculation and lineage.",
    "",
  ];
  for (const item of results) {
    lines.push(`## ${item.episodeCode} — ${item.episodeTitle}`, "");
    lines.push(`- Scenario: ${item.scenarioCode}`);
    lines.push(`- Reference time: ${item.referenceTime}`);
    lines.push(`- Expected: ${item.expected.outcomeType}${item.expected.candidateState ? ` ${item.expected.candidateState}` : ""}`);
    lines.push(`- Actual: ${item.outcome.type}${item.outcome.candidateState ? ` ${item.outcome.candidateState}` : ""}`);
    lines.push("");
    lines.push("### Evidence evaluation and effective contribution", "");
    lines.push("| Source | State | Age (s) | Freshness | Temporal | Spatial | Reliability | Uncertainty adj. | Potential influence | Dependency adj. | Conflict adj. | Coverage adj. | Effective contribution |");
    lines.push("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
    for (const ev of item.input.selectedEvidence) {
      const evaluation = item.evaluation.items.find((row) => row.evidenceId === ev.evidenceId);
      const contribution = item.reasoning.contributions.find((row) => row.evidenceId === ev.evidenceId);
      lines.push(`| ${ev.source} | ${ev.candidateState ?? "—"} | ${fmt(ev.ageSeconds, 2)} | ${fmt(evaluation?.freshnessValue)} | ${fmt(evaluation?.temporalRelevance)} | ${fmt(evaluation?.spatialRelevance)} | ${fmt(evaluation?.contextualReliability)} | ${fmt(evaluation?.uncertaintyAdjustment)} | ${fmt(evaluation?.potentialInfluence)} | ${fmt(contribution?.dependencyAdjustment)} | ${fmt(contribution?.conflictAdjustment)} | ${fmt(contribution?.coverageAdjustment)} | ${fmt(contribution?.effectiveContribution)} |`);
    }
    if (item.input.selectedEvidence.length === 0) lines.push("| — | — | — | — | — | — | — | — | — | — | — | — | — |");
    lines.push("");
    lines.push("### Fusion and reasoning", "");
    lines.push("| Metric | S1 | S2 | S3 | S4 |");
    lines.push("|---|---:|---:|---:|---:|");
    lines.push(`| Aggregate support | ${fmt(item.reasoning.aggregateSupport.S1)} | ${fmt(item.reasoning.aggregateSupport.S2)} | ${fmt(item.reasoning.aggregateSupport.S3)} | ${fmt(item.reasoning.aggregateSupport.S4)} |`);
    lines.push(`| Normalized support | ${fmt(item.reasoning.normalizedSupport.S1)} | ${fmt(item.reasoning.normalizedSupport.S2)} | ${fmt(item.reasoning.normalizedSupport.S3)} | ${fmt(item.reasoning.normalizedSupport.S4)} |`);
    lines.push("");
    lines.push(`- Top state: ${item.reasoning.topState ?? "none"}`);
    lines.push(`- Total effective contribution: ${fmt(item.reasoning.totalEffectiveContribution)}`);
    lines.push(`- Information groups: ${item.reasoning.informationGroupCount}`);
    lines.push(`- Support margin: ${fmt(item.reasoning.supportMargin)}`);
    lines.push(`- Normalized entropy: ${fmt(item.reasoning.normalizedEntropy)}`);
    lines.push("");
    lines.push("### Evidential sufficiency", "");
    lines.push("| Criterion | Passed | Threshold | Actual | Reason |");
    lines.push("|---|---:|---|---|---|");
    for (const criterion of item.sufficiency.criteria) {
      lines.push(`| ${criterion.code} | ${criterion.passed ? "Yes" : "No"} | ${JSON.stringify(criterion.threshold ?? null)} | ${JSON.stringify(criterion.actualValue ?? null)} | ${criterion.reasonCode ?? "—"} |`);
    }
    lines.push("");
    lines.push(`**Outcome:** ${item.outcome.type}${item.outcome.candidateState ? ` ${item.outcome.candidateState}` : ""}${item.outcome.presentationLabel ? ` (${item.outcome.presentationLabel})` : ""}`);
    if (item.outcome.reasonCodes.length) lines.push(`**Reason codes:** ${item.outcome.reasonCodes.join(", ")}`);
    lines.push(`**Traceability:** ${item.traceability.complete ? "complete" : `incomplete: ${item.traceability.missingLinks.join(", ")}`}`);
    lines.push("");
  }
  return lines.join("\n");
}

export async function exportResearchResults(
  baseline: ResearchRuntimeBaseline,
  results: EpisodeRunResult[],
): Promise<Record<string, string>> {
  const scenarioSummaries = RESEARCH_SCENARIOS.map((scenario) => {
    const rows = results.filter((item) => item.scenarioCode === scenario.code);
    return {
      scenarioCode: scenario.code,
      scenarioName: scenario.name,
      episodeCount: rows.length,
      passedEpisodes: rows.filter((item) => item.passed).length,
      failedEpisodes: rows.filter((item) => !item.passed).length,
      scenarioPassed: rows.length === scenario.episodes.length && rows.every((item) => item.passed),
      estimateCount: rows.filter((item) => item.outcome.type === "ESTIMATE").length,
      safeAbstentionCount: rows.filter((item) => item.outcome.type === "SAFE_ABSTENTION").length,
      traceabilityCompleteCount: rows.filter((item) => item.traceability.complete).length,
    };
  });

  const estimateCount = results.filter((item) => item.outcome.type === "ESTIMATE").length;
  const safeAbstentionCount = results.filter((item) => item.outcome.type === "SAFE_ABSTENTION").length;
  const passedEpisodes = results.filter((item) => item.passed).length;
  const completeTraceability = results.filter((item) => item.traceability.complete).length;
  const passedScenarios = scenarioSummaries.filter((item) => item.scenarioPassed).length;
  const metrics = {
    schemaVersion: 1,
    runnerVersion: RUNNER_VERSION,
    runLabel: runLabel(),
    cohortBaseTime: baseline.baseTime.toISOString(),
    configurationFreezeTime: baseline.configurationFreezeTime,
    generatedAt: new Date().toISOString(),
    scenarioCount: RESEARCH_SCENARIOS.length,
    episodeCount: ALL_RESEARCH_EPISODES.length,
    completedEpisodeCount: results.length,
    passedEpisodes,
    failedEpisodes: results.length - passedEpisodes,
    episodeAssertionSuccessRatePercent: results.length ? (passedEpisodes / results.length) * 100 : 0,
    passedScenarios,
    failedScenarios: scenarioSummaries.length - passedScenarios,
    scenarioSuccessRatePercent: scenarioSummaries.length ? (passedScenarios / scenarioSummaries.length) * 100 : 0,
    traceabilityCompleteCount: completeTraceability,
    traceabilityCompletenessPercent: results.length ? (completeTraceability / results.length) * 100 : 0,
    substantiveEstimateCount: estimateCount,
    safeAbstentionCount,
    substantiveEstimatePercent: results.length ? (estimateCount / results.length) * 100 : 0,
    safeAbstentionPercent: results.length ? (safeAbstentionCount / results.length) * 100 : 0,
    technicalErrorCount: results.filter((item) => Boolean(item.technicalError)).length,
    unavailableRepresentedAsS5Count: results.filter(
      (item) => item.outcome.type === "SAFE_ABSTENTION" && item.outcome.candidateState === "S5",
    ).length,
    resultIntegrityHash: sha256(results),
  };

  const jsonPath = await writeResearchJson("scenario-run-results.json", {
    schemaVersion: 1,
    runnerVersion: RUNNER_VERSION,
    runLabel: runLabel(),
    baseline: {
      baseTime: baseline.baseTime.toISOString(),
      facilityId: baseline.facilityId,
      zoneId: baseline.zoneId,
      zoneVersionId: baseline.zoneVersionId,
      configurationFreezeTime: baseline.configurationFreezeTime,
    },
    results,
  });
  const metricsPath = await writeResearchJson("thesis-metrics.json", metrics);

  const episodeRows = results.map((item) => ({
    scenarioCode: item.scenarioCode,
    episodeCode: item.episodeCode,
    referenceTime: item.referenceTime,
    expectedOutcomeType: item.expected.outcomeType,
    expectedCandidateState: item.expected.candidateState,
    actualOutcomeType: item.outcome.type,
    actualCandidateState: item.outcome.candidateState,
    safeAbstentionReasons: item.outcome.reasonCodes.join("|"),
    selectedEvidenceCount: item.input.selectedEvidenceCount,
    conflictDetected: item.relations.conflictDetected,
    conflictSeverities: item.relations.conflicts.map((conflict) => conflict.severity).join("|"),
    totalEffectiveContribution: item.reasoning.totalEffectiveContribution,
    informationGroupCount: item.reasoning.informationGroupCount,
    topState: item.reasoning.topState,
    supportMargin: item.reasoning.supportMargin,
    normalizedEntropy: item.reasoning.normalizedEntropy,
    sufficiencyOutcome: item.sufficiency.outcome,
    traceabilityComplete: item.traceability.complete,
    pass: item.passed,
    technicalError: item.technicalError,
    reasoningEpisodeId: item.reasoning.episodeId,
    outcomeId: item.outcome.id,
  }));
  const episodeCsvPath = await writeCsv(
    "scenario-episode-results.csv",
    Object.keys(episodeRows[0] ?? {}),
    episodeRows,
  );

  const summaryCsvPath = await writeCsv(
    "scenario-summary.csv",
    Object.keys(scenarioSummaries[0] ?? {}),
    scenarioSummaries,
  );

  const traceRows = results.map((item) => ({
    scenarioCode: item.scenarioCode,
    episodeCode: item.episodeCode,
    outcomeId: item.traceability.outcomeId,
    officialOutcomeId: item.traceability.officialOutcomeId,
    reasoningEpisodeId: item.traceability.reasoningEpisodeId,
    evaluationContextId: item.traceability.evaluationContextId,
    configurationBundleId: item.traceability.configurationBundleId,
    evidenceExpected: item.traceability.evidenceExpected,
    evidenceInBasis: item.traceability.evidenceInBasis,
    evaluationResultCount: item.traceability.evaluationResultCount,
    membershipCount: item.traceability.membershipCount,
    observationCount: item.traceability.observationCount,
    producerCount: item.traceability.producerCount,
    missingLinks: item.traceability.missingLinks.join("|"),
    complete: item.traceability.complete,
  }));
  const traceCsvPath = await writeCsv(
    "traceability-audit.csv",
    Object.keys(traceRows[0] ?? {}),
    traceRows,
  );

  const evidenceRows = results.flatMap((item) => item.input.selectedEvidence.map((ev) => {
    const evaluation = item.evaluation.items.find((row) => row.evidenceId === ev.evidenceId);
    const contribution = item.reasoning.contributions.find((row) => row.evidenceId === ev.evidenceId);
    return {
      scenarioCode: item.scenarioCode,
      episodeCode: item.episodeCode,
      referenceTime: item.referenceTime,
      evidenceId: ev.evidenceId,
      observationId: ev.observationId,
      producerId: ev.producerId,
      producerName: ev.producerName,
      producerType: ev.producerType,
      source: ev.source,
      candidateState: ev.candidateState,
      representedTime: ev.representedTime,
      ageSeconds: ev.ageSeconds,
      freshnessValue: evaluation?.freshnessValue ?? null,
      temporalRelevance: evaluation?.temporalRelevance ?? null,
      spatialRelevance: evaluation?.spatialRelevance ?? null,
      contextualReliability: evaluation?.contextualReliability ?? null,
      uncertaintyAdjustment: evaluation?.uncertaintyAdjustment ?? null,
      potentialInfluence: evaluation?.potentialInfluence ?? null,
      dependencyAdjustment: contribution?.dependencyAdjustment ?? null,
      redundancyAdjustment: contribution?.redundancyAdjustment ?? null,
      conflictAdjustment: contribution?.conflictAdjustment ?? null,
      coverageAdjustment: contribution?.coverageAdjustment ?? null,
      effectiveContribution: contribution?.effectiveContribution ?? null,
      contributionReasons: contribution?.reasons.join("|") ?? "",
    };
  }));
  const evidenceCsvPath = await writeCsv(
    "evidence-evaluation-calculations.csv",
    Object.keys(evidenceRows[0] ?? {}),
    evidenceRows,
  );

  const fusionRows = results.map((item) => ({
    scenarioCode: item.scenarioCode,
    episodeCode: item.episodeCode,
    episodeTitle: item.episodeTitle,
    supportS1: item.reasoning.aggregateSupport.S1 ?? 0,
    supportS2: item.reasoning.aggregateSupport.S2 ?? 0,
    supportS3: item.reasoning.aggregateSupport.S3 ?? 0,
    supportS4: item.reasoning.aggregateSupport.S4 ?? 0,
    normalizedS1: item.reasoning.normalizedSupport.S1 ?? 0,
    normalizedS2: item.reasoning.normalizedSupport.S2 ?? 0,
    normalizedS3: item.reasoning.normalizedSupport.S3 ?? 0,
    normalizedS4: item.reasoning.normalizedSupport.S4 ?? 0,
    topState: item.reasoning.topState,
    totalEffectiveContribution: item.reasoning.totalEffectiveContribution,
    informationGroupCount: item.reasoning.informationGroupCount,
    supportMargin: item.reasoning.supportMargin,
    normalizedEntropy: item.reasoning.normalizedEntropy,
    sufficiencyOutcome: item.sufficiency.outcome,
    failedCriteria: item.sufficiency.criteria.filter((criterion) => !criterion.passed).map((criterion) => criterion.code).join("|"),
    actualOutcomeType: item.outcome.type,
    actualCandidateState: item.outcome.candidateState,
    reasonCodes: item.outcome.reasonCodes.join("|"),
    passed: item.passed,
  }));
  const fusionCsvPath = await writeCsv(
    "episode-fusion-reasoning-results.csv",
    Object.keys(fusionRows[0] ?? {}),
    fusionRows,
  );

  const reasoningReportPath = await writeResearchText("operational-loop-reasoning-report.md", buildReasoningReport(results));

  return {
    scenarioRunResults: jsonPath,
    thesisMetrics: metricsPath,
    episodeResultsCsv: episodeCsvPath,
    scenarioSummaryCsv: summaryCsvPath,
    traceabilityAuditCsv: traceCsvPath,
    evidenceEvaluationCalculationsCsv: evidenceCsvPath,
    episodeFusionReasoningResultsCsv: fusionCsvPath,
    operationalLoopReasoningReport: reasoningReportPath,
  };
}
