import { createHash } from "node:crypto";
import { Prisma, type PrismaClient } from "@prisma/client";
import { ConfigurationService } from "@/modules/configuration/application/configuration-service";
import {
  evaluateClaim,
  QUALIFICATION_PURPOSES,
  type QualificationPurposeCode,
} from "../domain";

const METHOD_VERSION = "qualification-reference-1.0.0";
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object")
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`)
      .join(",")}}`;
  return JSON.stringify(value);
}
function hash(value: unknown) {
  return createHash("sha256").update(canonical(value)).digest("hex");
}

export class QualificationError extends Error {
  constructor(
    message: string,
    public status = 400,
    public code = "QUALIFICATION_REJECTED",
  ) {
    super(message);
  }
}
export interface QualificationContext {
  tenantId: string;
  actorUserId: string;
  correlationId?: string;
  causationId?: string;
  environment?: string;
}

export class QualificationService {
  private readonly configuration: ConfigurationService;
  constructor(private readonly prisma: PrismaClient) {
    this.configuration = new ConfigurationService(prisma);
  }

  async execute(
    input: { observationId: string; purpose: string; claimIds?: string[] },
    ctx: QualificationContext,
  ) {
    if (
      !QUALIFICATION_PURPOSES.includes(
        input.purpose as QualificationPurposeCode,
      )
    )
      throw new QualificationError(
        "Unsupported Qualification purpose",
        422,
        "PURPOSE_UNSUPPORTED",
      );
    const purpose = input.purpose as QualificationPurposeCode;
    const observation = await this.prisma.observation.findFirst({
      where: { id: input.observationId, tenantId: ctx.tenantId },
      include: {
        claims: true,
        targets: true,
        producer: { include: { scopes: true } },
        producerRegistration: true,
        withdrawals: true,
        correctionsFrom: true,
        correctionsTo: true,
        artifactReferences: true,
      },
    });
    if (!observation)
      throw new QualificationError(
        "Observation not found",
        404,
        "OBSERVATION_NOT_FOUND",
      );
    const selected = input.claimIds?.length
      ? observation.claims.filter((c) => input.claimIds!.includes(c.id))
      : observation.claims;
    if (!selected.length)
      throw new QualificationError(
        "No claims selected",
        422,
        "NO_CLAIMS_SELECTED",
      );
    const target = observation.targets[0];
    let bundle;
    try {
      bundle = await this.configuration.createBundle(
        `Qualification ${observation.id} ${purpose}`,
        {
          tenantId: ctx.tenantId,
          facilityId: target?.facilityId ?? undefined,
          zoneId: target?.zoneId ?? undefined,
          process: "QUALIFICATION",
          purpose,
          environment: ctx.environment ?? process.env.NODE_ENV ?? "development",
          sourceClass: observation.producer.producerType,
          referenceTime: new Date(),
        },
      );
    } catch (cause) {
      return this.recordTechnicalFailure(observation.id, purpose, ctx, cause);
    }
    return this.prisma.$transaction(async (tx) => {
      const startedAt = new Date();
      const episode = await tx.qualificationEpisode.create({
        data: {
          tenantId: ctx.tenantId,
          observationId: observation.id,
          purpose,
          methodVersion: METHOD_VERSION,
          configurationBundleId: bundle.id,
          status: "RUNNING",
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
          createdBy: ctx.actorUserId,
          startedAt,
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "QualificationStarted",
          eventVersion: 1,
          subject: `qualification:${episode.id}`,
          payload: {
            episodeId: episode.id,
            observationId: observation.id,
            purpose,
          },
          occurredAt: startedAt,
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
        },
      });
      const records = [];
      for (const claim of selected) {
        const facilityExists = target?.facilityId
          ? !!(await tx.facility.findFirst({
              where: { id: target.facilityId, tenantId: ctx.tenantId },
            }))
          : false;
        const zoneExists = target?.zoneId
          ? !!(await tx.parkingZone.findFirst({
              where: {
                id: target.zoneId,
                facility: { tenantId: ctx.tenantId },
              },
            }))
          : false;
        const purposeScopes = observation.producer.scopes.filter((s) =>
          s.scopeType.startsWith("PURPOSE"),
        );
        const producerAuthorized =
          observation.producerRegistration.status === "ACTIVE" &&
          (!purposeScopes.length ||
            purposeScopes.some((s) => s.scopeType === `PURPOSE:${purpose}`));
        const decision = evaluateClaim({
          claimType: claim.claimType,
          originalValue: claim.originalValue,
          normalizedValue: claim.normalizedValue,
          unit: claim.unit,
          representedTime: claim.representedTime,
          precision: observation.representedTimePrecision,
          uncertainty: claim.uncertainty,
          provenance: claim.provenance,
          hasTarget: !!target,
          facilityExists,
          zoneExists,
          producerAuthorized,
          withdrawn: observation.withdrawals.length > 0,
          correctionLineageValid:
            observation.observationMode !== "CORRECTION" ||
            observation.correctionsTo.length > 0,
          artifactCount: observation.artifactReferences.length,
          purpose,
        });
        const completedAt = new Date();
        const integrityHash = hash({
          episodeId: episode.id,
          claimId: claim.id,
          purpose,
          outcome: decision.outcome,
          reasons: decision.reasons,
          limitations: decision.limitations,
          bundleId: bundle.id,
          methodVersion: METHOD_VERSION,
        });
        const record = await tx.qualificationRecord.create({
          data: {
            episodeId: episode.id,
            observationId: observation.id,
            claimId: claim.id,
            purpose,
            facilityId: target?.facilityId,
            zoneId: target?.zoneId,
            methodVersion: METHOD_VERSION,
            configurationBundleId: bundle.id,
            outcome: decision.outcome,
            reasons: decision.reasons,
            startedAt,
            completedAt,
            correlationId: ctx.correlationId,
            causationId: ctx.causationId,
            integrityHash,
            limitations: decision.limitations.length
              ? { create: decision.limitations.map((code) => ({ code })) }
              : undefined,
            ruleExecutions: {
              create: decision.rules.map((r) => ({
                ruleCode: r.ruleCode,
                ruleVersion: r.ruleVersion,
                outcome: r.outcome,
                reasonCode: r.reasonCode,
                details: r.details as Prisma.InputJsonValue | undefined,
              })),
            },
          },
          include: { limitations: true, ruleExecutions: true },
        });
        let evidence = null;
        if (
          decision.outcome === "QUALIFIED" ||
          decision.outcome === "QUALIFIED_WITH_LIMITATIONS"
        ) {
          const evidenceHash = hash({
            qualificationRecordId: record.id,
            observationId: observation.id,
            claimId: claim.id,
            purpose,
            value: claim.normalizedValue ?? claim.originalValue,
          });
          evidence = await tx.evidence.create({
            data: {
              tenantId: ctx.tenantId,
              observationId: observation.id,
              claimId: claim.id,
              qualificationRecordId: record.id,
              purpose,
              qualifiedSemantics: claim.claimType,
              normalizedValue: (claim.normalizedValue ??
                claim.originalValue) as Prisma.InputJsonValue,
              unit: claim.unit,
              facilityId: target?.facilityId,
              zoneId: target?.zoneId,
              zoneVersionId: target?.zoneId
                ? (
                    await tx.zoneVersion.findFirst({
                      where: {
                        zoneId: target.zoneId,
                        lifecycle: "ACTIVE",
                        effectiveFrom: { lte: claim.representedTime },
                        OR: [
                          { effectiveUntil: null },
                          { effectiveUntil: { gt: claim.representedTime } },
                        ],
                      },
                      orderBy: { versionNumber: "desc" },
                    })
                  )?.id
                : undefined,
              representedTime: claim.representedTime,
              timePrecision: observation.representedTimePrecision,
              timeUncertainty: observation.representedTimeUncertainty,
              spatialCoverage: target?.assertedValue as
                Prisma.InputJsonValue | undefined,
              coverageType: target?.assertionType,
              producerId: observation.producerId,
              observationMode: observation.observationMode,
              producerConfidence: claim.producerConfidence,
              uncertainty: claim.uncertainty as
                Prisma.InputJsonValue | undefined,
              limitations:
                decision.limitations as unknown as Prisma.InputJsonValue,
              integrityHash: evidenceHash,
              artifactReferences: observation.artifactReferences.length
                ? {
                    create: observation.artifactReferences.map((a) => ({
                      artifactId: a.artifactId,
                      purpose: a.purpose,
                    })),
                  }
                : undefined,
            },
          });
          await tx.outboxEvent.create({
            data: {
              eventType: "EvidenceEstablished",
              eventVersion: 1,
              subject: `evidence:${evidence.id}`,
              payload: {
                evidenceId: evidence.id,
                qualificationRecordId: record.id,
                observationId: observation.id,
                claimId: claim.id,
              },
              occurredAt: completedAt,
              correlationId: ctx.correlationId,
              causationId: ctx.causationId,
            },
          });
        }
        records.push({ ...record, evidence });
      }
      const completedAt = new Date();
      await tx.qualificationEpisode.update({
        where: { id: episode.id },
        data: { status: "COMPLETED", completedAt },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "QualificationCompleted",
          eventVersion: 1,
          subject: `qualification:${episode.id}`,
          payload: {
            episodeId: episode.id,
            recordCount: records.length,
            evidenceCount: records.filter((r) => r.evidence).length,
          },
          occurredAt: completedAt,
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
        },
      });
      return {
        episode: { ...episode, status: "COMPLETED", completedAt },
        records,
      };
    });
  }

  private async recordTechnicalFailure(
    observationId: string,
    purpose: QualificationPurposeCode,
    ctx: QualificationContext,
    cause: unknown,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const now = new Date();
      const episode = await tx.qualificationEpisode.create({
        data: {
          tenantId: ctx.tenantId,
          observationId,
          purpose,
          methodVersion: METHOD_VERSION,
          status: "FAILED_TECHNICALLY",
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
          createdBy: ctx.actorUserId,
          startedAt: now,
          completedAt: now,
        },
      });
      const failure = await tx.qualificationTechnicalFailure.create({
        data: {
          episodeId: episode.id,
          code: "CONFIGURATION_UNAVAILABLE",
          message:
            cause instanceof Error
              ? cause.message
              : "Required Configuration unavailable",
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "QualificationFailedTechnically",
          eventVersion: 1,
          subject: `qualification:${episode.id}`,
          payload: { episodeId: episode.id, code: failure.code },
          occurredAt: now,
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
        },
      });
      return { episode, records: [], technicalFailure: failure };
    });
  }

  getEpisode(id: string, tenantId: string) {
    return this.prisma.qualificationEpisode.findFirst({
      where: { id, tenantId },
      include: {
        configurationBundle: { include: { entries: true } },
        technicalFailure: true,
        records: {
          include: {
            claim: true,
            limitations: true,
            ruleExecutions: true,
            evidence: true,
          },
        },
      },
    });
  }
  getEpisodeForExplorer(id: string) {
    return this.prisma.qualificationEpisode.findUnique({
      where: { id },
      include: {
        configurationBundle: { include: { entries: true } },
        technicalFailure: true,
        records: {
          include: {
            claim: true,
            limitations: true,
            ruleExecutions: true,
            evidence: true,
          },
        },
      },
    });
  }
  getRecord(id: string, tenantId: string) {
    return this.prisma.qualificationRecord.findFirst({
      where: { id, episode: { tenantId } },
      include: {
        observation: true,
        claim: true,
        limitations: true,
        ruleExecutions: true,
        evidence: true,
        configurationBundle: true,
      },
    });
  }
  listRecords(tenantId: string, take = 100) {
    return this.prisma.qualificationRecord.findMany({
      where: { episode: { tenantId } },
      include: { claim: true, limitations: true, evidence: true },
      orderBy: [{ completedAt: "desc" }, { id: "desc" }],
      take: Math.min(take, 100),
    });
  }
  listEpisodes(tenantId?: string, take = 100) {
    return this.prisma.qualificationEpisode.findMany({
      where: tenantId ? { tenantId } : undefined,
      include: {
        observation: true,
        technicalFailure: true,
        records: { include: { evidence: true } },
      },
      orderBy: { startedAt: "desc" },
      take: Math.min(take, 100),
    });
  }
}
