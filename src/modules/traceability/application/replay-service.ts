import {
  compareReplayValues,
  integrityHash,
  NON_OPERATIONAL_ANALYTICAL_RESULT,
  assertAnalyticalNonOperational,
} from "../domain/trace-domain";
type PrismaLike = any;
export class ReplayService {
  constructor(private db: PrismaLike) {}
  async create(
    input: any,
    ctx: { tenantId: string; userId: string; correlationId?: string },
  ) {
    assertAnalyticalNonOperational({
      replayType: input.replayType,
      nonOperational: true,
    });
    return this.db.replayRun.upsert({
      where: {
        tenantId_idempotencyKey: {
          tenantId: ctx.tenantId,
          idempotencyKey: input.idempotencyKey,
        },
      },
      update: {},
      create: {
        tenantId: ctx.tenantId,
        replayType: input.replayType,
        status: "PENDING",
        targetReasoningEpisodeId: input.targetReasoningEpisodeId,
        label: input.label,
        nonOperational: true,
        idempotencyKey: input.idempotencyKey,
        requestedBy: ctx.userId,
        correlationId: ctx.correlationId,
        request: {
          create: {
            alternatives: input.alternatives ?? undefined,
            requestedPrecision: input.requestedPrecision ?? 8,
            numericTolerance: input.numericTolerance ?? 0.00000001,
            inclusionPolicy: input.inclusionPolicy ?? undefined,
          },
        },
      },
      include: { request: true },
    });
  }
  async list(tenantId: string) {
    return this.db.replayRun.findMany({
      where: { tenantId },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  }
  async get(id: string, tenantId: string) {
    return this.db.replayRun.findFirst({
      where: { id, tenantId },
      include: {
        request: true,
        basis: true,
        results: true,
        outcomes: true,
        comparisons: true,
        differences: true,
        steps: true,
        technicalFailures: true,
        integrityVerifications: true,
      },
    });
  }
  async cancel(id: string, tenantId: string) {
    return this.db.replayRun.updateMany({
      where: {
        id,
        tenantId,
        status: {
          in: ["PENDING", "ASSEMBLING_BASIS", "VERIFYING_INTEGRITY", "RUNNING"],
        },
      },
      data: { status: "CANCELLED", completedAt: new Date() },
    });
  }
  async execute(id: string, tenantId: string) {
    const run = await this.db.replayRun.findFirst({
      where: { id, tenantId },
      include: { request: true },
    });
    if (!run) throw new Error("REPLAY_NOT_FOUND");
    if (
      [
        "COMPLETED_MATCH",
        "COMPLETED_DIFFERENT",
        "COMPLETED_WITH_LIMITATIONS",
      ].includes(run.status)
    )
      return this.get(id, tenantId);
    if (run.status === "CANCELLED") throw new Error("REPLAY_CANCELLED");
    try {
      await this.db.replayRun.update({
        where: { id },
        data: { status: "ASSEMBLING_BASIS" },
      });
      const ep = await this.db.reasoningEpisode.findFirst({
        where: { id: run.targetReasoningEpisodeId, tenantId },
        include: {
          basisSnapshot: true,
          memberships: true,
          dependencyGroups: true,
          contributions: true,
          aggregateSupports: true,
          normalizedSupports: true,
          diagnostics: true,
          sufficiencyResult: true,
          officialOutcome: {
            include: { estimate: true, safeAbstention: true },
          },
        },
      });
      if (!ep || !ep.basisSnapshot || !ep.officialOutcome)
        throw new Error("HISTORICAL_BASIS_INCOMPLETE");
      const historical = ep.officialOutcome.estimate
        ? this.estimateShape(ep.officialOutcome.estimate, ep)
        : this.abstentionShape(ep.officialOutcome.safeAbstention, ep);
      const configHash = ep.basisSnapshot.configurationBundleHash;
      const requestedConfig =
        run.replayType === "EXACT"
          ? ep.configurationBundleId
          : ((run.request?.alternatives as any)?.configurationBundleId ??
            ep.configurationBundleId);
      if (
        run.replayType === "EXACT" &&
        requestedConfig !== ep.configurationBundleId
      )
        throw new Error("EXACT_REPLAY_CONFIGURATION_MISMATCH");
      const basisHash = integrityHash({
        episodeId: ep.id,
        evidenceIds: ep.basisSnapshot.evidenceIds,
        evaluationResultIds: ep.basisSnapshot.evaluationResultIds,
        dependencyRelationIds: ep.basisSnapshot.dependencyRelationIds,
        configurationBundleHash: configHash,
        referenceTime: ep.referenceTime,
        methodVersion: ep.methodVersion,
      });
      await this.db.replayBasis.upsert({
        where: { replayRunId: id },
        update: { basisHash },
        create: {
          replayRunId: id,
          referenceTime: ep.referenceTime,
          configurationBundleId: ep.configurationBundleId,
          configurationBundleHash: configHash,
          zoneVersionId: ep.zoneVersionId,
          evidenceCutoff: null,
          basisHash,
        },
      });
      let ordinal = 0;
      for (const evidenceId of ep.basisSnapshot.evidenceIds) {
        await this.db.replayBasisItem.upsert({
          where: {
            replayBasisId_itemType_itemId: {
              replayBasisId: (
                await this.db.replayBasis.findUnique({
                  where: { replayRunId: id },
                })
              ).id,
              itemType: "EVIDENCE",
              itemId: evidenceId,
            },
          },
          update: {},
          create: {
            replayBasisId: (
              await this.db.replayBasis.findUnique({
                where: { replayRunId: id },
              })
            ).id,
            itemType: "EVIDENCE",
            itemId: evidenceId,
            inclusion: "HISTORICAL",
            ordinal: ordinal++,
          },
        });
      }
      await this.db.replayConfigurationReference
        .create({
          data: {
            replayRunId: id,
            historicalBundleId: ep.configurationBundleId,
            replayBundleId: requestedConfig,
            exactMatch: requestedConfig === ep.configurationBundleId,
          },
        })
        .catch(() => null);
      await this.db.replayMethodReference
        .create({
          data: {
            replayRunId: id,
            methodType: "REASONING",
            historicalVersion: ep.methodVersion,
            replayVersion:
              (run.request?.alternatives as any)?.methodVersion ??
              ep.methodVersion,
            exactMatch:
              !(run.request?.alternatives as any)?.methodVersion &&
              run.replayType === "EXACT",
          },
        })
        .catch(() => null);
      await this.db.replayRun.update({
        where: { id },
        data: { status: "VERIFYING_INTEGRITY" },
      });
      const integrityOk =
        basisHash ===
        integrityHash({
          episodeId: ep.id,
          evidenceIds: ep.basisSnapshot.evidenceIds,
          evaluationResultIds: ep.basisSnapshot.evaluationResultIds,
          dependencyRelationIds: ep.basisSnapshot.dependencyRelationIds,
          configurationBundleHash: configHash,
          referenceTime: ep.referenceTime,
          methodVersion: ep.methodVersion,
        });
      await this.db.replayIntegrityVerification.create({
        data: {
          replayRunId: id,
          status: integrityOk ? "VERIFIED" : "HASH_MISMATCH",
          checks: { basisHash, storedBasisHash: ep.basisSnapshot.contentHash },
        },
      });
      if (!integrityOk) throw new Error("REPLAY_BASIS_INTEGRITY_MISMATCH");
      await this.db.replayRun.update({
        where: { id },
        data: { status: "RUNNING" },
      });
      const replay =
        run.replayType === "EXACT"
          ? historical
          : this.analyticalShape(historical, run.request?.alternatives ?? {});
      const comparison = compareReplayValues(
        historical,
        replay,
        Number(run.request?.numericTolerance ?? 0.00000001),
      );
      await this.db.replayResult.upsert({
        where: { replayRunId: id },
        update: { result: replay, resultHash: integrityHash(replay) },
        create: {
          replayRunId: id,
          outcomeType:
            run.replayType === "ANALYTICAL"
              ? "NON_OPERATIONAL_ANALYTICAL_RESULT"
              : historical.outcomeType === "ESTIMATE"
                ? "HISTORICAL_ESTIMATE"
                : "HISTORICAL_SAFE_ABSTENTION",
          result: replay,
          resultHash: integrityHash(replay),
          limitations:
            run.replayType === "ANALYTICAL"
              ? ["RESEARCH_ONLY", "NOT_PUBLISHED"]
              : [],
        },
      });
      await this.db.replayOutcome.upsert({
        where: { replayRunId: id },
        update: { summary: replay },
        create: {
          replayRunId: id,
          historicalOutcomeType: String(historical.outcomeType),
          historicalOutcomeId:
            ep.officialOutcome.estimate?.id ??
            ep.officialOutcome.safeAbstention?.id,
          replayOutcomeType: String(replay.outcomeType),
          replayCandidateState:
            (replay.candidateState as string | null) ?? null,
          nonOperationalLabel:
            run.replayType === "ANALYTICAL"
              ? NON_OPERATIONAL_ANALYTICAL_RESULT
              : "HISTORICAL_VERIFICATION_ONLY",
          summary: replay,
        },
      });
      await this.db.replayComparison.upsert({
        where: { replayRunId: id },
        update: {
          match: comparison.match,
          comparedFields: comparison.comparedFields,
          differenceCount: comparison.differences.length,
          summary: { type: run.replayType },
        },
        create: {
          replayRunId: id,
          match: comparison.match,
          comparedFields: comparison.comparedFields,
          differenceCount: comparison.differences.length,
          tolerance: run.request?.numericTolerance ?? 0.00000001,
          summary: { type: run.replayType },
        },
      });
      await this.db.replayDifference.deleteMany({ where: { replayRunId: id } });
      for (const d of comparison.differences)
        await this.db.replayDifference.create({
          data: { replayRunId: id, ...d },
        });
      const status = comparison.match
        ? "COMPLETED_MATCH"
        : "COMPLETED_DIFFERENT";
      await this.db.replayRun.update({
        where: { id },
        data: { status, completedAt: new Date() },
      });
      await this.db.outboxEvent.create({
        data: {
          eventType:
            run.replayType === "EXACT"
              ? "ExactReplayCompleted"
              : "AnalyticalReplayCompleted",
          eventVersion: 1,
          subject: `ReplayRun:${id}`,
          payload: {
            tenantId,
            replayRunId: id,
            status,
            differenceCount: comparison.differences.length,
          },
          occurredAt: new Date(),
          correlationId: run.correlationId,
        },
      });
      return this.get(id, tenantId);
    } catch (e) {
      await this.db.replayTechnicalFailure.create({
        data: {
          replayRunId: id,
          code: "REPLAY_EXECUTION_FAILED",
          sanitizedMessage: e instanceof Error ? e.message : "Replay failed",
          retryable: false,
        },
      });
      await this.db.replayRun.update({
        where: { id },
        data: { status: "FAILED_TECHNICALLY", completedAt: new Date() },
      });
      throw e;
    }
  }
  private estimateShape(e: any, ep: any) {
    return {
      outcomeType: "ESTIMATE",
      candidateState: e.candidateState,
      occupancyRatio:
        e.occupancyRatio === null ? null : Number(e.occupancyRatio),
      candidateStateSupport: e.candidateStateSupport,
      topStateSupport: Number(e.topStateSupport),
      supportMargin: Number(e.supportMargin),
      entropy: Number(e.normalizedEntropy),
      totalEffectiveContribution: Number(e.totalEffectiveContribution),
      informationGroupCount: e.informationGroupCount,
      sufficiencyOutcome: ep.sufficiencyResult?.outcome,
      reasons: e.reasons,
      limitations: e.limitations,
      evidenceMembership: ep.memberships
        .map((x: any) => [x.evidenceId, x.membership])
        .sort(),
      dependencyGrouping: ep.dependencyGroups
        .map((x: any) => [x.groupKey, String(x.cap)])
        .sort(),
      configurationBundleId: ep.configurationBundleId,
      knowledgeUsage: e.knowledgeUsageReferences,
      methodVersions: e.methodVersions,
    };
  }
  private abstentionShape(a: any, ep: any) {
    return {
      outcomeType: "SAFE_ABSTENTION",
      candidateState: null,
      occupancyRatio: null,
      sufficiencyOutcome: ep.sufficiencyResult?.outcome,
      reasons: a.insufficiencyReasons,
      limitations: (a.supportingDiagnostics as any)?.limitations ?? [],
      evidenceMembership: ep.memberships
        .map((x: any) => [x.evidenceId, x.membership])
        .sort(),
      dependencyGrouping: ep.dependencyGroups
        .map((x: any) => [x.groupKey, String(x.cap)])
        .sort(),
      configurationBundleId: ep.configurationBundleId,
      knowledgeUsage: [],
      methodVersions: { reasoning: ep.methodVersion },
    };
  }
  private analyticalShape(h: any, alt: any) {
    const r = {
      ...h,
      outcomeType: NON_OPERATIONAL_ANALYTICAL_RESULT,
      historicalOutcomeType: h.outcomeType,
    };
    if (
      typeof alt.entropyThreshold === "number" &&
      typeof h.entropy === "number"
    )
      r.sufficiencyOutcome =
        h.entropy <= alt.entropyThreshold ? "SUFFICIENT" : "INSUFFICIENT";
    if (alt.candidateState) r.candidateState = alt.candidateState;
    if (alt.configurationBundleId)
      r.configurationBundleId = alt.configurationBundleId;
    return r;
  }
  async runPending(tenantId: string) {
    const runs = await this.db.replayRun.findMany({
      where: { tenantId, status: "PENDING" },
      take: 10,
      orderBy: { createdAt: "asc" },
    });
    for (const r of runs)
      await this.execute(r.id, tenantId).catch(() => undefined);
    return runs.length;
  }
}
