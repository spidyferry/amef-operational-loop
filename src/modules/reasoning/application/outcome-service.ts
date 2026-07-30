import { createHash, randomUUID } from "node:crypto";
import { Prisma, PrismaClient } from "@prisma/client";

const METHOD_VERSION = "amef-outcome-completion-v1";
const CONFIDENCE_METHOD_VERSION = "amef-estimate-confidence-v1";
const hash = (value: unknown) =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex");

export class OutcomeCompletionError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

function confidence(input: {
  top: number;
  margin: number;
  entropy: number;
  total: number;
  groups: number;
  limitations: number;
}) {
  const diversity = Math.min(1, input.groups / 3);
  const contribution = Math.min(1, input.total);
  const limitationPenalty = Math.min(0.35, input.limitations * 0.05);
  const score = Math.max(
    0,
    Math.min(
      1,
      input.top * 0.3 +
        input.margin * 0.2 +
        (1 - input.entropy) * 0.2 +
        contribution * 0.15 +
        diversity * 0.15 -
        limitationPenalty,
    ),
  );
  return {
    score,
    category: score >= 0.8 ? "HIGH" : score >= 0.6 ? "MODERATE" : "LOW",
    components: { ...input, diversity, contribution, limitationPenalty },
    methodVersion: CONFIDENCE_METHOD_VERSION,
  };
}

export class OutcomeService {
  constructor(private prisma: PrismaClient) {}

  async complete(episodeId: string, tenantId: string) {
    const existing = await this.getByEpisode(episodeId, tenantId);
    if (existing) return existing;

    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const ep = await tx.reasoningEpisode.findFirst({
            where: { id: episodeId, tenantId },
            include: {
              sufficiencyResult: { include: { reasons: true } },
              normalizedSupports: true,
              aggregateSupports: true,
              diagnostics: true,
              contributions: true,
              dependencyGroups: true,
              configurationBundle: { include: { entries: true } },
              technicalFailure: true,
            },
          });
          if (!ep)
            throw new OutcomeCompletionError(
              "Reasoning Episode not found",
              404,
            );
          if (ep.technicalFailure)
            return this.technicalFailureResponse(ep.id, ep.technicalFailure);
          const suff = ep.sufficiencyResult;
          if (!suff)
            throw new OutcomeCompletionError(
              "Sufficiency must be assessed first",
              409,
            );
          if (suff.outcome === "SUFFICIENCY_TECHNICAL_FAILURE") {
            const failure = await tx.reasoningTechnicalFailure.upsert({
              where: { episodeId },
              update: {},
              create: {
                episodeId,
                code: "SUFFICIENCY_TECHNICAL_FAILURE",
                message:
                  "Reasoning completion stopped because Sufficiency failed technically",
              },
            });
            await tx.reasoningEpisode.update({
              where: { id: episodeId },
              data: { status: "FAILED_TECHNICALLY" },
            });
            await tx.outboxEvent.create({
              data: {
                eventType: "ReasoningFailedTechnically",
                eventVersion: 1,
                subject: `reasoning:${episodeId}`,
                payload: { episodeId, failureId: failure.id },
                occurredAt: new Date(),
              },
            });
            return this.technicalFailureResponse(episodeId, failure);
          }

          const officialId = randomUUID();
          const officialType =
            suff.outcome === "SUFFICIENT" ? "ESTIMATE" : "SAFE_ABSTENTION";
          const officialHash = hash({
            episodeId,
            officialType,
            sufficiencyResultId: suff.id,
            configurationBundleId: ep.configurationBundleId,
          });
          const official = await tx.reasoningOfficialOutcome.create({
            data: {
              id: officialId,
              episodeId,
              outcomeType: officialType,
              integrityHash: officialHash,
            },
          });

          if (officialType === "ESTIMATE") {
            const supports = Object.fromEntries(
              ep.normalizedSupports.map((x) => [x.state, Number(x.value)]),
            );
            const ranked = Object.entries(supports).sort((a, b) => b[1] - a[1]);
            const first = ranked[0];
            if (!first || first[1] === ranked[1]?.[1])
              throw new OutcomeCompletionError(
                "A unique top Candidate State is required",
                409,
              );
            const candidateState = first[0];
            if (!["S1", "S2", "S3", "S4"].includes(candidateState))
              throw new OutcomeCompletionError("Invalid Candidate State", 500);
            const diag = (code: string) =>
              ep.diagnostics.find((x) => x.code === code)?.value as
                number | undefined;
            const top = first[1],
              margin = Number(
                diag("SUPPORT_MARGIN") ?? top - (ranked[1]?.[1] ?? 0),
              );
            const entropy = Number(diag("NORMALIZED_ENTROPY") ?? 0);
            const total = ep.contributions.reduce(
              (n, c) => n + Number(c.finalValue),
              0,
            );
            const conf = confidence({
              top,
              margin,
              entropy,
              total,
              groups: ep.dependencyGroups.length,
              limitations: suff.limitations.length,
            });
            const payload = {
              episodeId,
              candidateState,
              supports,
              top,
              margin,
              entropy,
              total,
              groups: ep.dependencyGroups.length,
              confidence: conf,
            };
            const estimate = await tx.estimate.create({
              data: {
                id: randomUUID(),
                officialOutcomeId: official.id,
                reasoningEpisodeId: episodeId,
                tenantId,
                facilityId: ep.facilityId,
                zoneId: ep.zoneId,
                zoneVersionId: ep.zoneVersionId,
                referenceTime: ep.referenceTime,
                candidateState,
                occupancyRatio: null,
                candidateStateSupport: supports as Prisma.InputJsonValue,
                topStateSupport: top,
                supportMargin: margin,
                normalizedEntropy: entropy,
                totalEffectiveContribution: total,
                informationGroupCount: ep.dependencyGroups.length,
                confidenceCategory: conf.category,
                confidenceScore: conf.score,
                confidenceComponents: conf.components as Prisma.InputJsonValue,
                reasons: [],
                limitations: suff.limitations,
                configurationBundleId: ep.configurationBundleId,
                methodVersions: {
                  reasoning: ep.methodVersion,
                  completion: METHOD_VERSION,
                  confidence: conf.methodVersion,
                },
                knowledgeUsageReferences: [],
                integrityHash: hash(payload),
              },
            });
            await tx.reasoningEpisode.update({
              where: { id: episodeId },
              data: { status: "COMPLETED_WITH_ESTIMATE" },
            });
            await tx.outboxEvent.create({
              data: {
                eventType: "EstimateProduced",
                eventVersion: 1,
                subject: `reasoning:${episodeId}`,
                payload: { episodeId, estimateId: estimate.id },
                occurredAt: new Date(),
              },
            });
            return { type: "ESTIMATE", estimate };
          }

          const reasons = suff.reasons.map((r) => r.code);
          const diagnostics = Object.fromEntries(
            ep.diagnostics.map((d) => [d.code, d.value]),
          );
          const safe = await tx.safeAbstention.create({
            data: {
              id: randomUUID(),
              officialOutcomeId: official.id,
              reasoningEpisodeId: episodeId,
              tenantId,
              facilityId: ep.facilityId,
              zoneId: ep.zoneId,
              zoneVersionId: ep.zoneVersionId,
              referenceTime: ep.referenceTime,
              insufficiencyReasons: reasons,
              supportingDiagnostics: diagnostics as Prisma.InputJsonValue,
              configurationBundleId: ep.configurationBundleId,
              integrityHash: hash({ episodeId, reasons, diagnostics }),
            },
          });
          await tx.reasoningEpisode.update({
            where: { id: episodeId },
            data: { status: "COMPLETED_WITH_SAFE_ABSTENTION" },
          });
          await tx.outboxEvent.create({
            data: {
              eventType: "SafeAbstentionProduced",
              eventVersion: 1,
              subject: `reasoning:${episodeId}`,
              payload: { episodeId, safeAbstentionId: safe.id },
              occurredAt: new Date(),
            },
          });
          return { type: "SAFE_ABSTENTION", safeAbstention: safe };
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error: any) {
      if (error?.code === "P2002") {
        const replay = await this.getByEpisode(episodeId, tenantId);
        if (replay) return replay;
      }
      throw error;
    }
  }

  async getByEpisode(episodeId: string, tenantId: string) {
    const x = await this.prisma.reasoningOfficialOutcome.findFirst({
      where: { episodeId, episode: { tenantId } },
      include: { estimate: true, safeAbstention: true },
    });
    if (!x) return null;
    return x.outcomeType === "ESTIMATE"
      ? { type: "ESTIMATE", estimate: x.estimate }
      : { type: "SAFE_ABSTENTION", safeAbstention: x.safeAbstention };
  }
  getEstimate(id: string, tenantId: string) {
    return this.prisma.estimate.findFirst({ where: { id, tenantId } });
  }
  listEstimates(tenantId: string) {
    return this.prisma.estimate.findMany({
      where: { tenantId },
      orderBy: [{ referenceTime: "desc" }, { id: "desc" }],
      take: 100,
    });
  }
  getSafeAbstention(id: string, tenantId: string) {
    return this.prisma.safeAbstention.findFirst({ where: { id, tenantId } });
  }
  listSafeAbstentions(tenantId: string) {
    return this.prisma.safeAbstention.findMany({
      where: { tenantId },
      orderBy: [{ referenceTime: "desc" }, { id: "desc" }],
      take: 100,
    });
  }
  private technicalFailureResponse(episodeId: string, failure: any) {
    return { type: "TECHNICAL_FAILURE", episodeId, technicalFailure: failure };
  }
}
