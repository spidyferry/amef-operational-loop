import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { Prisma, PrismaClient } from "@prisma/client";

import { TechnicalIntakeService } from "../../src/modules/observations/application/technical-intake-service";
import { QualificationService } from "../../src/modules/qualification/application/qualification-service";
import {
  ALL_RESEARCH_EPISODES,
  RESEARCH_COHORT_NAME,
  RESEARCH_FACILITY_CODE,
  RESEARCH_SCENARIOS,
  RESEARCH_SCENARIO_VERSION,
  RESEARCH_ZONE_CODE,
  RESEARCH_ZONE_STABLE_KEY,
  type ObservationFixture,
  type ResearchEpisodeFixture,
  type SourceCode,
  validateResearchFixtureCardinality,
} from "../../prisma/seeds/research/scenario-definitions";

export const prisma = new PrismaClient();
export const intakeService = new TechnicalIntakeService(prisma);
export const qualificationService = new QualificationService(prisma);

export const RESEARCH_PURPOSE = "CURRENT_OPERATIONAL_ESTIMATION";
export const VALIDATION_PURPOSE = "VALIDATION_REFERENCE";
export const RESEARCH_CAPACITY = 20;
export const RESEARCH_MODEL_VERSION = "cv-fixture-v1.0.0";
export const RESEARCH_IMPLEMENTATION_VERSION = "0.1.0-thesis-minimum-v1";

export type ResearchActors = {
  researcherUserId: string;
  contributorUserId: string;
  officerUserId: string;
};

export type ResearchProducer = {
  id: string;
  registrationId: string;
  name: string;
  producerType: string;
};

export type ResearchBaseline = {
  tenantId: string;
  facilityId: string;
  zoneId: string;
  zoneVersionId: string;
  actors: ResearchActors;
  producers: Record<SourceCode, ResearchProducer>;
  baseTime: Date;
  configurationFreezeTime: Date;
  scenarioVersionIds: Record<string, string>;
  cohortId: string;
};

export function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, item]) => `${JSON.stringify(key)}:${stableJson(item)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

export function sha256(value: unknown): string {
  return createHash("sha256").update(stableJson(value)).digest("hex");
}

export function parseBaseTime(): Date {
  const raw = process.env.RESEARCH_SEED_BASE_TIME ?? "2026-08-01T08:00:00.000Z";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) throw new Error(`Invalid RESEARCH_SEED_BASE_TIME: ${raw}`);
  parsed.setUTCSeconds(0, 0);
  return parsed;
}

export function episodeReferenceTime(baseTime: Date, episode: ResearchEpisodeFixture): Date {
  return new Date(baseTime.getTime() + episode.referenceOffsetMinutes * 60_000);
}

function actorEmail(name: "researcher" | "contributor" | "officer"): string {
  if (name === "researcher") return process.env.SEED_RESEARCHER_EMAIL ?? "researcher@parkease.local";
  if (name === "contributor") return process.env.SEED_CONTRIBUTOR_EMAIL ?? "contributor@parkease.local";
  return process.env.SEED_OFFICER_EMAIL ?? "officer@parkease.local";
}

async function requireActors(tenantId: string): Promise<ResearchActors> {
  const emails = {
    researcher: actorEmail("researcher").toLowerCase().trim(),
    contributor: actorEmail("contributor").toLowerCase().trim(),
    officer: actorEmail("officer").toLowerCase().trim(),
  };
  const users = await prisma.user.findMany({
    where: { tenantId, email: { in: Object.values(emails) } },
    select: { id: true, email: true },
  });
  const byEmail = new Map(users.map((user) => [user.email, user.id]));
  const researcherUserId = byEmail.get(emails.researcher);
  const contributorUserId = byEmail.get(emails.contributor);
  const officerUserId = byEmail.get(emails.officer);
  if (!researcherUserId || !contributorUserId || !officerUserId) {
    throw new Error("Demo researcher, contributor, and officer users are required. Run the normal prisma seed first.");
  }
  return { researcherUserId, contributorUserId, officerUserId };
}

async function ensureProducer(
  tenantId: string,
  name: string,
  producerType: string,
  purposes: string[],
): Promise<ResearchProducer> {
  let producer = await prisma.producer.findFirst({ where: { tenantId, name, producerType } });
  if (!producer) producer = await prisma.producer.create({ data: { tenantId, name, producerType } });

  let registration = await prisma.producerRegistration.findFirst({
    where: { producerId: producer.id, status: "ACTIVE" },
    orderBy: { registeredAt: "desc" },
  });
  if (!registration) {
    registration = await prisma.producerRegistration.create({
      data: { producerId: producer.id, status: "ACTIVE", registeredAt: new Date() },
    });
  }

  for (const purpose of purposes) {
    const scopeType = `PURPOSE:${purpose}`;
    const existing = await prisma.producerScope.findFirst({ where: { producerId: producer.id, scopeType } });
    if (!existing) await prisma.producerScope.create({ data: { producerId: producer.id, scopeType } });
  }

  return { id: producer.id, registrationId: registration.id, name: producer.name, producerType: producer.producerType };
}

async function ensureConfiguration(
  input: {
    key: string;
    category: string;
    description: string;
    dataType: string;
    value: Prisma.InputJsonValue;
  },
  zoneId: string,
  effectiveFrom: Date,
): Promise<string> {
  const item = await prisma.configurationItem.upsert({
    where: { key: input.key },
    create: {
      key: input.key,
      category: input.category,
      description: input.description,
      dataType: input.dataType,
      required: false,
    },
    update: {
      category: input.category,
      description: input.description,
      dataType: input.dataType,
    },
  });

  const scopedVersions = await prisma.configurationVersion.findMany({
    where: { itemId: item.id, scopeType: "ZONE", scopeId: zoneId },
    orderBy: { versionNumber: "desc" },
  });
  const same = scopedVersions.find(
    (version) => stableJson(version.value) === stableJson(input.value),
  );
  if (same) {
    if (same.status !== "ACTIVE") {
      await prisma.configurationVersion.update({
        where: { id: same.id },
        data: { status: "ACTIVE", validationState: "VALID", approvedAt: same.approvedAt ?? new Date(), activatedAt: same.activatedAt ?? new Date() },
      });
    }
    return same.id;
  }

  await prisma.configurationVersion.updateMany({
    where: { itemId: item.id, scopeType: "ZONE", scopeId: zoneId, status: "ACTIVE" },
    data: { status: "SUPERSEDED", supersededAt: new Date(), effectiveUntil: effectiveFrom },
  });

  // versionNumber is unique per ConfigurationItem across every scope.
  // Do not derive it only from ZONE-scoped versions: a GLOBAL/FACILITY version
  // may already use the same number and would cause Prisma P2002.
  const maxVersion = await prisma.configurationVersion.aggregate({
    where: { itemId: item.id },
    _max: { versionNumber: true },
  });

  const version = await prisma.configurationVersion.create({
    data: {
      itemId: item.id,
      versionNumber: (maxVersion._max.versionNumber ?? 0) + 1,
      value: input.value,
      status: "ACTIVE",
      scopeType: "ZONE",
      scopeId: zoneId,
      environment: process.env.NODE_ENV ?? "production",
      validationState: "VALID",
      validationResult: { valid: true, source: "THESIS_RESEARCH_SEED" },
      effectiveFrom,
      approvedAt: new Date(),
      activatedAt: new Date(),
    },
  });
  return version.id;
}

async function ensureResearchConfiguration(zoneId: string, effectiveFrom: Date): Promise<string[]> {
  const boundaries = [
    { state: "S1", lower: 0, lowerInclusive: true, upper: 0.30, upperInclusive: true },
    { state: "S2", lower: 0.30, lowerInclusive: false, upper: 0.85, upperInclusive: true },
    { state: "S3", lower: 0.85, lowerInclusive: false, upper: 1.00, upperInclusive: false },
    { state: "S4", lower: 1.00, lowerInclusive: true, upper: null, upperInclusive: false },
  ];
  const sufficiencyPolicy = {
    totalEffectiveContribution: 0.70,
    minimumInformationGroups: 2,
    topStateSupport: 0.55,
    supportMargin: 0.15,
    normalizedEntropyExclusiveUpper: 0.70,
    minimumZoneCoverage: 0.80,
    singleSource: {
      enabled: true,
      crowdOnlyEnabled: false,
      approvedSourceClasses: ["CAMERA", "MODEL_DEPLOYMENT", "PARKING_OFFICER"],
      maxAgeSeconds: 10,
      minimumContextualReliability: 0.80,
      minimumTopStateSupport: 0.80,
      maximumEntropy: 0.40,
    },
  };
  const rows = [
    { key: "candidate_state.boundaries", category: "CANDIDATE_STATE_BOUNDARIES", description: "Frozen thesis S1-S4 boundaries", dataType: "array", value: boundaries },
    { key: "operational.window_seconds", category: "OPERATIONAL_WINDOW", description: "Frozen thesis operational window", dataType: "object", value: { seconds: 60 } },
    { key: "operational.cadence_seconds", category: "OPERATIONAL_CADENCE", description: "Frozen thesis operational cadence", dataType: "object", value: { seconds: 60 } },
    { key: "freshness.very_fresh_seconds", category: "GENERAL", description: "Very-Fresh boundary used by EvaluationService", dataType: "object", value: { value: 10 } },
    { key: "freshness.current_use_horizon_seconds", category: "GENERAL", description: "Current Evidence horizon used by EvaluationService", dataType: "object", value: { value: 120 } },
    { key: "freshness.decay_function", category: "GENERAL", description: "Linear temporal decay for thesis scenarios", dataType: "object", value: { value: "linear" } },
    { key: "evaluation.contextual_reliability_baseline", category: "CONTEXTUAL_RELIABILITY", description: "Controlled contextual reliability baseline", dataType: "object", value: { value: 0.90 } },
    { key: "entropy.high_entropy_threshold", category: "GENERAL", description: "Diagnostic high entropy threshold", dataType: "object", value: { value: 0.70 } },
    { key: "sufficiency.policy", category: "GENERAL", description: "Frozen thesis Evidential Sufficiency policy", dataType: "object", value: sufficiencyPolicy },
  ] satisfies Array<{ key: string; category: string; description: string; dataType: string; value: Prisma.InputJsonValue }>;
  const ids: string[] = [];
  for (const row of rows) ids.push(await ensureConfiguration(row, zoneId, effectiveFrom));
  return ids;
}

async function ensureScenarioVersions(): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  for (const fixture of RESEARCH_SCENARIOS) {
    const scenario = await prisma.goldenScenario.upsert({
      where: { code: fixture.code },
      create: { code: fixture.code, name: fixture.name, description: fixture.description, active: true },
      update: { name: fixture.name, description: fixture.description, active: true },
    });
    const versionPayload = {
      scenarioCode: fixture.code,
      scenarioVersion: RESEARCH_SCENARIO_VERSION,
      episodes: fixture.episodes,
      nonPublishing: true,
      oneParkingZone: true,
    };
    const expectedResult = {
      episodeCount: fixture.episodes.length,
      expectedOutcomes: fixture.episodes.map((episode) => ({ code: episode.code, ...episode.expected })),
    };
    const integrityHash = sha256({ versionPayload, expectedResult });
    let version = await prisma.goldenScenarioVersion.findFirst({
      where: { scenarioId: scenario.id, integrityHash },
    });
    if (!version) {
      const max = await prisma.goldenScenarioVersion.aggregate({ where: { scenarioId: scenario.id }, _max: { version: true } });
      version = await prisma.goldenScenarioVersion.create({
        data: {
          scenarioId: scenario.id,
          version: (max._max.version ?? 0) + 1,
          fixture: versionPayload as unknown as Prisma.InputJsonValue,
          expectedResult: expectedResult as unknown as Prisma.InputJsonValue,
          integrityHash,
        },
      });
    }
    result[fixture.code] = version.id;
  }
  return result;
}

export async function ensureResearchBaseline(): Promise<ResearchBaseline> {
  validateResearchFixtureCardinality();
  const baseTime = parseBaseTime();
  const configurationFreezeTime = new Date(baseTime.getTime() - 24 * 60 * 60_000);
  const tenant = await prisma.tenant.findUnique({ where: { slug: "demo" } });
  if (!tenant) throw new Error("Demo tenant not found. Run the normal seed first.");
  const actors = await requireActors(tenant.id);

  const facility = await prisma.facility.upsert({
    where: { tenantId_code: { tenantId: tenant.id, code: RESEARCH_FACILITY_CODE } },
    create: {
      tenantId: tenant.id,
      code: RESEARCH_FACILITY_CODE,
      name: "ParkEase Thesis Research Facility",
      description: "Controlled one-zone research facility for AMEF thesis evaluation",
      timezone: "Asia/Jakarta",
      lifecycleStatus: "ACTIVE",
      createdBy: actors.researcherUserId,
    },
    update: {
      name: "ParkEase Thesis Research Facility",
      description: "Controlled one-zone research facility for AMEF thesis evaluation",
      lifecycleStatus: "ACTIVE",
      updatedBy: actors.researcherUserId,
    },
  });

  const zone = await prisma.parkingZone.upsert({
    where: { facilityId_stableKey: { facilityId: facility.id, stableKey: RESEARCH_ZONE_STABLE_KEY } },
    create: {
      facilityId: facility.id,
      stableKey: RESEARCH_ZONE_STABLE_KEY,
      name: "Thesis Parking Zone 01",
      description: "Single controlled Parking Zone used for 20 minimum Reasoning Episodes",
      lifecycleStatus: "ACTIVE",
      createdBy: actors.researcherUserId,
    },
    update: {
      name: "Thesis Parking Zone 01",
      description: "Single controlled Parking Zone used for 20 minimum Reasoning Episodes",
      lifecycleStatus: "ACTIVE",
      updatedBy: actors.researcherUserId,
    },
  });

  const zoneVersion = await prisma.zoneVersion.upsert({
    where: { zoneId_versionNumber: { zoneId: zone.id, versionNumber: 1 } },
    create: {
      zoneId: zone.id,
      versionNumber: 1,
      name: "Thesis Parking Zone 01",
      code: RESEARCH_ZONE_CODE,
      description: "Frozen spatial version for the thesis controlled scenarios",
      geometry: { type: "Polygon", coordinates: [[[104.0, 1.0], [104.001, 1.0], [104.001, 1.001], [104.0, 1.001], [104.0, 1.0]]] },
      geometryType: "Polygon",
      supportedVehicleClasses: ["CAR"],
      lifecycle: "ACTIVE",
      approvedAt: configurationFreezeTime,
      approvedBy: actors.researcherUserId,
      activatedAt: configurationFreezeTime,
      effectiveFrom: configurationFreezeTime,
      createdBy: actors.researcherUserId,
    },
    update: {},
  });

  await prisma.zoneCapacityVersion.upsert({
    where: { zoneId_versionNumber: { zoneId: zone.id, versionNumber: 1 } },
    create: {
      zoneId: zone.id,
      zoneVersionId: zoneVersion.id,
      versionNumber: 1,
      capacity: RESEARCH_CAPACITY,
      capacityUnit: "SLOT",
      supportedVehicleClasses: ["CAR"],
      source: "THESIS_CONFIGURATION_BASELINE",
      lifecycle: "ACTIVE",
      approvedAt: configurationFreezeTime,
      approvedBy: actors.researcherUserId,
      effectiveFrom: configurationFreezeTime,
      activatedAt: configurationFreezeTime,
      createdBy: actors.researcherUserId,
    },
    update: {},
  });

  const activeMode = await prisma.operationalModeRecord.findFirst({
    where: { zoneId: zone.id, lifecycle: "ACTIVE", effectiveUntil: null },
  });
  if (!activeMode) {
    await prisma.operationalModeRecord.create({
      data: {
        zoneId: zone.id,
        mode: "OPEN",
        lifecycle: "ACTIVE",
        effectiveFrom: configurationFreezeTime,
        sourceAuthority: "THESIS_CONFIGURATION_BASELINE",
        reasonCode: "CONTROLLED_RESEARCH_ZONE_OPEN",
        createdBy: actors.researcherUserId,
        approvedBy: actors.researcherUserId,
        approvedAt: configurationFreezeTime,
        activatedAt: configurationFreezeTime,
      },
    });
  }

  await ensureResearchConfiguration(zone.id, configurationFreezeTime);

  const producers: Record<SourceCode, ResearchProducer> = {
    CV: await ensureProducer(tenant.id, "Thesis Camera C-01 Model Producer", "MODEL_DEPLOYMENT", [RESEARCH_PURPOSE]),
    FIELD: await ensureProducer(tenant.id, "Thesis Direct Field Observer", "HUMAN_CROWD", [RESEARCH_PURPOSE]),
    VALIDATOR: await ensureProducer(tenant.id, "Thesis Independent Validation Observer", "PARKING_OFFICER", [VALIDATION_PURPOSE]),
  };

  const scenarioVersionIds = await ensureScenarioVersions();
  const definition = {
    code: "THESIS-MINIMUM-20-EPISODES-V1",
    implementationVersion: RESEARCH_IMPLEMENTATION_VERSION,
    database: "PostgreSQL 16.4",
    cvModelVersion: RESEARCH_MODEL_VERSION,
    baseTime: baseTime.toISOString(),
    configurationFreezeTime: configurationFreezeTime.toISOString(),
    facilityCode: RESEARCH_FACILITY_CODE,
    zoneCode: RESEARCH_ZONE_CODE,
    zoneId: zone.id,
    capacity: RESEARCH_CAPACITY,
    fusionWindowSeconds: 60,
    veryFreshSeconds: 10,
    currentEvidenceHorizonSeconds: 120,
    highEntropyThreshold: 0.70,
    candidateStateBoundaries: [
      { state: "S1", range: "[0,0.30]" },
      { state: "S2", range: "(0.30,0.85]" },
      { state: "S3", range: "(0.85,1.00)" },
      { state: "S4", range: "[1.00,infinity)" },
    ],
    scenarioCount: RESEARCH_SCENARIOS.length,
    reasoningEpisodeCount: ALL_RESEARCH_EPISODES.length,
    scenarios: RESEARCH_SCENARIOS.map((scenario) => ({ code: scenario.code, name: scenario.name, episodeCodes: scenario.episodes.map((episode) => episode.code) })),
    validationEpisodes: ALL_RESEARCH_EPISODES.filter((episode) => episode.learningSource).map((episode) => episode.code),
    prospectiveKnowledgeEpisode: ALL_RESEARCH_EPISODES.find((episode) => episode.prospectiveKnowledgeUse)?.code,
    limitations: [
      "One Parking Zone",
      "Two operational Observation sources",
      "Twenty controlled Reasoning Episodes",
      "No statistical generalization",
      "One prospective Knowledge Version demonstration",
    ],
  };
  const integrityHash = sha256(definition);
  let cohort = await prisma.researchCohort.findFirst({ where: { tenantId: tenant.id, name: RESEARCH_COHORT_NAME } });
  if (!cohort) {
    cohort = await prisma.researchCohort.create({
      data: {
        tenantId: tenant.id,
        name: RESEARCH_COHORT_NAME,
        definition: definition as unknown as Prisma.InputJsonValue,
        integrityHash,
        lockedAt: new Date(),
        createdBy: actors.researcherUserId,
      },
    });
  } else if (cohort.integrityHash !== integrityHash) {
    if (cohort.lockedAt) throw new Error(`Research cohort ${cohort.id} is locked with a different definition. Use a new cohort name/version.`);
    cohort = await prisma.researchCohort.update({
      where: { id: cohort.id },
      data: { definition: definition as unknown as Prisma.InputJsonValue, integrityHash, lockedAt: new Date() },
    });
  }

  await prisma.systemMetadata.upsert({
    where: { key: "research.thesis.minimum_seed" },
    create: { key: "research.thesis.minimum_seed", value: JSON.stringify({ cohortId: cohort.id, baseTime: baseTime.toISOString(), episodeCount: 20 }) },
    update: { value: JSON.stringify({ cohortId: cohort.id, baseTime: baseTime.toISOString(), episodeCount: 20 }) },
  });

  return {
    tenantId: tenant.id,
    facilityId: facility.id,
    zoneId: zone.id,
    zoneVersionId: zoneVersion.id,
    actors,
    producers,
    baseTime,
    configurationFreezeTime,
    scenarioVersionIds,
    cohortId: cohort.id,
  };
}

function actorForSource(source: SourceCode, actors: ResearchActors): string {
  if (source === "CV") return actors.researcherUserId;
  if (source === "FIELD") return actors.contributorUserId;
  return actors.officerUserId;
}

function normalizedValue(
  fixture: ObservationFixture,
  episode: ResearchEpisodeFixture,
): Prisma.InputJsonValue {
  if (fixture.claimType === "OCCUPIED_QUANTITY") return fixture.occupiedQuantity ?? 0;
  if (!fixture.state) throw new Error(`${episode.code}/${fixture.source} requires a Candidate State`);
  if (fixture.normalizedStyle === "STATE_OBJECT") {
    return {
      state: fixture.state,
      value: fixture.state,
      occupancyRatio: episode.occupancyRatio ?? null,
      occupied: episode.occupancyCount ?? null,
      capacity: RESEARCH_CAPACITY,
    };
  }
  return fixture.state;
}

export async function seedEpisodeObservations(
  baseline: ResearchBaseline,
  episode: ResearchEpisodeFixture,
): Promise<Array<{ source: SourceCode; observationId: string; evidenceIds: string[]; qualificationOutcomes: string[] }>> {
  const referenceTime = episodeReferenceTime(baseline.baseTime, episode);
  const result: Array<{ source: SourceCode; observationId: string; evidenceIds: string[]; qualificationOutcomes: string[] }> = [];

  for (let index = 0; index < episode.observations.length; index += 1) {
    const fixture = episode.observations[index];
    if (!fixture) continue;
    const producer = baseline.producers[fixture.source];
    const representedTime = new Date(referenceTime.getTime() - fixture.ageSeconds * 1000);
    const submittedTime = new Date(representedTime.getTime() + 1000);
    const purpose = fixture.source === "VALIDATOR" ? VALIDATION_PURPOSE : RESEARCH_PURPOSE;
    const idempotencyKey = `thesis-v1:${episode.code}:${fixture.source}:${index + 1}`;
    const stateOrValue = fixture.claimType === "OCCUPIED_QUANTITY" ? fixture.occupiedQuantity ?? 0 : fixture.state;
    const input = {
      producerId: producer.id,
      producerRegistrationId: producer.registrationId,
      observationMode: fixture.source === "CV" ? "MODEL_INFERENCE" as const : "OFFICER_FIELD_REPORT" as const,
      schemaVersion: "1.0",
      originalRepresentation: {
        researchScenarioCode: episode.scenarioCode,
        researchEpisodeCode: episode.code,
        source: fixture.source,
        modelVersion: fixture.source === "CV" ? RESEARCH_MODEL_VERSION : null,
        candidateState: fixture.state ?? null,
        occupiedQuantity: episode.occupancyCount ?? fixture.occupiedQuantity ?? null,
        occupancyRatio: episode.occupancyRatio ?? null,
        capacity: RESEARCH_CAPACITY,
        occlusion: fixture.occlusion ?? "LOW",
        controlledFixture: true,
      },
      ...(fixture.includeTarget === false ? {} : { facilityId: baseline.facilityId, zoneId: baseline.zoneId }),
      representedTime: representedTime.toISOString(),
      representedTimePrecision: "SECOND" as const,
      submittedTime: submittedTime.toISOString(),
      purposeHints: [purpose],
      artifactIds: [],
      ...(fixture.source === "VALIDATOR"
        ? { exposure: { type: "VALIDATION_REFERENCE_BLIND", exposedValue: { episodeCode: episode.code }, blindnessState: "BLIND" } }
        : {}),
      claims: [
        {
          type: fixture.claimType ?? "CANDIDATE_STATE",
          originalValue: stateOrValue ?? null,
          normalizedValue: normalizedValue(fixture, episode),
          unit: fixture.claimType === "OCCUPIED_QUANTITY" ? fixture.unit ?? "COUNT" : undefined,
          representedTime: representedTime.toISOString(),
          producerConfidence: fixture.producerConfidence ?? 0.90,
          uncertainty: { value: fixture.uncertaintyValue ?? 0.05, occlusion: fixture.occlusion ?? "LOW" },
          provenance: {
            scenarioCode: episode.scenarioCode,
            episodeCode: episode.code,
            source: fixture.source,
            modelVersion: fixture.source === "CV" ? RESEARCH_MODEL_VERSION : null,
            controlledFixture: true,
          },
        },
      ],
      ...(fixture.source === "FIELD"
        ? { contributorContext: { safetyDecision: "SAFE_TO_REPORT" as const, motionState: "STOPPED", speedMps: 0, source: "THESIS_RESEARCH_SEED", limitations: [] } }
        : {}),
    };
    const payloadSize = Buffer.byteLength(JSON.stringify(input), "utf8");
    const actorUserId = actorForSource(fixture.source, baseline.actors);
    const observation = await intakeService.record(input, {
      tenantId: baseline.tenantId,
      actorUserId,
      mediaType: "application/json",
      payloadSize,
      idempotencyKey,
      correlationId: `thesis:${episode.code}`,
      causationId: episode.scenarioCode,
      requestId: `research-seed:${idempotencyKey}`,
      userAgent: "ParkEase Thesis Research Seed v1",
    });

    if (fixture.withdrawBeforeQualification) {
      const existingWithdrawal = await prisma.observationWithdrawal.findFirst({ where: { observationId: observation.id } });
      if (!existingWithdrawal) {
        await intakeService.withdraw(
          observation.id,
          { reasonCode: "RESEARCH_FIXTURE_WITHDRAWAL", notes: "Controlled insufficient-Evidence fixture" },
          { tenantId: baseline.tenantId, actorUserId, mediaType: "application/json", payloadSize: 2, idempotencyKey: `${idempotencyKey}:withdraw` },
        );
      }
    }

    const existingQualification = await prisma.qualificationEpisode.findFirst({
      where: { observationId: observation.id, purpose, status: "COMPLETED" },
      include: { records: { include: { evidence: true } } },
      orderBy: { completedAt: "desc" },
    });
    const qualification = existingQualification
      ? { records: existingQualification.records }
      : await qualificationService.execute(
          { observationId: observation.id, purpose },
          { tenantId: baseline.tenantId, actorUserId: baseline.actors.researcherUserId, correlationId: `thesis:${episode.code}`, causationId: observation.id },
        );
    const outcomes = qualification.records.map((record) => record.outcome);
    const evidenceIds = qualification.records.flatMap((record) => record.evidence ? [record.evidence.id] : []);
    if (!outcomes.includes(fixture.expectedQualification)) {
      throw new Error(`${episode.code}/${fixture.source}: expected Qualification ${fixture.expectedQualification}, actual ${outcomes.join(",")}`);
    }
    result.push({ source: fixture.source, observationId: observation.id, evidenceIds, qualificationOutcomes: outcomes });
  }
  return result;
}

export async function writeResearchJson(fileName: string, payload: unknown): Promise<string> {
  const outputDir = path.resolve(process.cwd(), process.env.RESEARCH_OUTPUT_DIR ?? "research-output");
  await mkdir(outputDir, { recursive: true });
  const outputPath = path.join(outputDir, fileName);
  await writeFile(outputPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  return outputPath;
}
