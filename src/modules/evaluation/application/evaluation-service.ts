import { createHash } from "node:crypto";
import { Prisma, type PrismaClient } from "@prisma/client";
import { ConfigurationService } from "@/modules/configuration/application/configuration-service";
import { freshness, potentialInfluence, clamp01, type DecayFunction } from "../domain";
const METHOD_VERSION = "evaluation-reference-1.0.0";

export function evidenceIdFilter(ids: string[] | undefined): Prisma.EvidenceWhereInput {
  return ids === undefined ? {} : { id: { in: ids } };
}
const json = (v: unknown) => JSON.stringify(v, Object.keys((v ?? {}) as object).sort());
const hash = (v: unknown) => createHash("sha256").update(json(v)).digest("hex");
export class EvaluationError extends Error { constructor(message: string, public status=400, public code="EVALUATION_ERROR") { super(message); } }
export class EvaluationService {
  private configuration: ConfigurationService;
  constructor(private prisma: PrismaClient) { this.configuration = new ConfigurationService(prisma); }
  async createContext(input: { facilityId?: string; zoneId?: string; zoneVersionId?: string; purpose: string; referenceTime: string; evidenceIds?: string[]; currentContextSnapshot?: unknown }, ctx: { tenantId: string; actorUserId: string; correlationId?: string; causationId?: string }) {
    const referenceTime = new Date(input.referenceTime); if (Number.isNaN(referenceTime.getTime())) throw new EvaluationError("Invalid reference time",422);
    let bundle;
    try { bundle = await this.configuration.createBundle(`Evaluation ${referenceTime.toISOString()}`, { tenantId: ctx.tenantId, facilityId: input.facilityId, zoneId: input.zoneId, process: "EVALUATION", purpose: input.purpose, environment: process.env.NODE_ENV ?? "development", referenceTime }); }
    catch (e) { throw new EvaluationError(e instanceof Error ? e.message : "Configuration unavailable",503,"CONFIGURATION_UNAVAILABLE"); }
    return this.prisma.evaluationContext.create({ data: { tenantId: ctx.tenantId, facilityId: input.facilityId, zoneId: input.zoneId, zoneVersionId: input.zoneVersionId, purpose: input.purpose, referenceTime, configurationBundleId: bundle.id, currentContextSnapshot: (input.currentContextSnapshot ?? { evidenceIds: input.evidenceIds ?? [] }) as Prisma.InputJsonValue, methodVersions: { evaluation: METHOD_VERSION } as Prisma.InputJsonValue, createdBy: ctx.actorUserId, correlationId: ctx.correlationId, causationId: ctx.causationId } });
  }
  async execute(contextId: string, tenantId: string, evidenceIds?: string[]) {
    const context = await this.prisma.evaluationContext.findFirst({ where: { id: contextId, tenantId }, include: { configurationBundle: { include: { entries: true } } } });
    if (!context) throw new EvaluationError("Evaluation context not found",404);
    const snapshot = context.currentContextSnapshot as { evidenceIds?: string[] };
    // An explicit empty array means “evaluate no Evidence”. It must not fall back
    // to an unfiltered tenant-wide query, because Safe Abstention scenarios rely
    // on a genuinely empty Current Evidence basis.
    const ids = evidenceIds !== undefined ? evidenceIds : snapshot.evidenceIds;
    const evidences = await this.prisma.evidence.findMany({ where: { tenantId, ...evidenceIdFilter(ids), lifecycle: { in: ["ESTABLISHED","SUPERSEDED","ARCHIVED","REDACTED"] } } });
    const cfg = Object.fromEntries(context.configurationBundle.entries.map(e => [e.itemKey, e.valueSnapshot]));
    const veryFreshMs = Number((cfg["freshness.very_fresh_seconds"] as any)?.value ?? cfg["very_fresh_boundary_seconds"] ?? 10) * 1000;
    const horizonMs = Number((cfg["freshness.current_use_horizon_seconds"] as any)?.value ?? cfg["freshness_horizon_seconds"] ?? 300) * 1000;
    const decay = String((cfg["freshness.decay_function"] as any)?.value ?? "linear") as DecayFunction;
    const baseline = Number((cfg["evaluation.contextual_reliability_baseline"] as any)?.value ?? 0.7);
    return this.prisma.$transaction(async tx => {
      const startedAt = new Date(); await tx.evaluationContext.update({ where: { id: context.id }, data: { status: "RUNNING", startedAt } });
      await tx.outboxEvent.create({ data: { eventType: "EvaluationStarted", eventVersion: 1, subject: `evaluation:${context.id}`, payload: { contextId: context.id, count: evidences.length }, occurredAt: startedAt } });
      const items: unknown[] = []; let limited = false;
      for (const e of evidences) {
        try {
          const ageMs = context.referenceTime.getTime() - e.representedTime.getTime(); const fr = freshness(ageMs, veryFreshMs, horizonMs, decay);
          const targetRelevant = (!context.facilityId || context.facilityId === e.facilityId) && (!context.zoneId || context.zoneId === e.zoneId);
          const spatial = targetRelevant ? 1 : 0; const temporal = ageMs > horizonMs ? 0 : 1; const coverage = Number((e.spatialCoverage as any)?.fraction ?? 1);
          const reliability = clamp01(baseline); const uncertainty = clamp01(1 - Number((e.uncertainty as any)?.value ?? 0));
          const influence = potentialInfluence(fr.value, temporal, spatial * coverage, reliability, uncertainty);
          const limitations = [fr.anomaly, coverage < 1 ? "PARTIAL_COVERAGE" : null, !targetRelevant ? "TARGET_MISMATCH" : null].filter(Boolean) as string[];
          limited ||= limitations.length > 0;
          const completedAt = new Date(); const integrityHash = hash({ contextId, evidenceId: e.id, ageMs, fr: fr.value, temporal, spatial, reliability, uncertainty, influence });
          const result = await tx.evaluationResult.create({ data: { contextId, evidenceId: e.id, status: limitations.length ? "COMPLETED_WITH_LIMITATIONS" : "COMPLETED", ageMilliseconds: BigInt(ageMs), freshnessValue: fr.value, temporalRelevance: temporal, spatialRelevance: spatial, contextualReliability: reliability, uncertaintyAdjustment: uncertainty, potentialInfluence: influence, targetRelevant, zoneVersionMatch: context.zoneVersionId ? context.zoneVersionId === e.zoneVersionId : null, coverageFraction: coverage, coverageType: e.coverageType, operationalModeContext: (context.currentContextSnapshot as Prisma.InputJsonValue), producerConfidence: e.producerConfidence, reasons: limitations, methodVersion: METHOD_VERSION, integrityHash, completedAt,
            factors: { create: [ ["FRESHNESS",fr.value],["TEMPORAL_RELEVANCE",temporal],["SPATIAL_RELEVANCE",spatial*coverage],["CONTEXTUAL_RELIABILITY",reliability],["UNCERTAINTY_ADJUSTMENT",uncertainty] ].map(([factorCode,value]) => ({ factorCode: String(factorCode), value: Number(value), method: METHOD_VERSION })) },
            limitations: limitations.length ? { create: limitations.map(code => ({ code })) } : undefined,
            freshnessAssessment: { create: { ageMilliseconds: BigInt(ageMs), value: fr.value, decayFunction: decay, veryFreshMs: BigInt(veryFreshMs), horizonMs: BigInt(horizonMs), anomalyCode: fr.anomaly, basis: { representedTime: e.representedTime, referenceTime: context.referenceTime } as Prisma.InputJsonValue } },
            reliabilityAssessment: { create: { value: reliability, basis: { producerId: e.producerId, observationMode: e.observationMode, baseline } as Prisma.InputJsonValue, method: METHOD_VERSION, limitations: [] } },
            influenceAssessment: { create: { freshness: fr.value, temporal, spatial: spatial*coverage, reliability, uncertainty, value: influence, formula: "F*T*S*C*U" } }
          }, include: { factors: true, limitations: true, freshnessAssessment: true, reliabilityAssessment: true, influenceAssessment: true } }); items.push(result);
        } catch (cause) { const failure = await tx.evaluationTechnicalFailure.create({ data: { contextId, evidenceId: e.id, code: "EVALUATION_ITEM_FAILURE", message: cause instanceof Error ? cause.message : "Evaluation failed" } }); items.push({ evidenceId: e.id, status: "FAILED_TECHNICALLY", failure }); }
      }
      const status = items.some((i:any)=>i.status==="FAILED_TECHNICALLY") && !items.some((i:any)=>i.status?.startsWith("COMPLETED")) ? "FAILED_TECHNICALLY" : limited || items.some((i:any)=>i.status==="FAILED_TECHNICALLY") ? "COMPLETED_WITH_LIMITATIONS" : "COMPLETED";
      const completedAt = new Date(); await tx.evaluationContext.update({ where: { id: contextId }, data: { status, completedAt } });
      await tx.outboxEvent.create({ data: { eventType: status === "FAILED_TECHNICALLY" ? "EvaluationFailedTechnically" : status === "COMPLETED_WITH_LIMITATIONS" ? "EvaluationCompletedWithLimitations" : "EvaluationCompleted", eventVersion: 1, subject: `evaluation:${contextId}`, payload: { contextId, status, resultCount: items.length }, occurredAt: completedAt } });
      return { contextId, status, items };
    });
  }
  getContext(id:string,tenantId:string){return this.prisma.evaluationContext.findFirst({where:{id,tenantId},include:{configurationBundle:true,results:{include:{evidence:true,factors:true,limitations:true,freshnessAssessment:true,reliabilityAssessment:true,influenceAssessment:true}},technicalFailures:true}})}
  getResult(id:string,tenantId:string){return this.prisma.evaluationResult.findFirst({where:{id,context:{tenantId}},include:{context:true,evidence:true,factors:true,limitations:true,freshnessAssessment:true,reliabilityAssessment:true,influenceAssessment:true,knowledgeReferences:true}})}
  listResults(tenantId:string,take=100){return this.prisma.evaluationResult.findMany({where:{context:{tenantId}},include:{context:true,evidence:true},orderBy:[{completedAt:"desc"},{id:"desc"}],take:Math.min(take,100)})}
  byEvidence(evidenceId:string,tenantId:string){return this.prisma.evaluationResult.findMany({where:{evidenceId,context:{tenantId}},include:{context:true,freshnessAssessment:true,reliabilityAssessment:true,influenceAssessment:true},orderBy:{completedAt:"desc"}})}
}
