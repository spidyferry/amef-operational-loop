import { createHash } from "node:crypto";
import { Prisma, type PrismaClient } from "@prisma/client";
import { ConfigurationService } from "@/modules/configuration/application/configuration-service";
import {
  STATES,
  oneHot,
  stateForRatio,
  normalizeVector,
  aggregate,
  metrics,
  capGroup,
  type SupportVector,
} from "../domain";
const METHOD = "reasoning-reference-1.0.0";
const hash = (v: unknown) =>
  createHash("sha256")
    .update(
      JSON.stringify(v, (_k, x) => (typeof x === "bigint" ? x.toString() : x)),
    )
    .digest("hex");
export class ReasoningError extends Error {
  constructor(
    message: string,
    public status = 400,
    public code = "REASONING_ERROR",
  ) {
    super(message);
  }
}
export class ReasoningService {
  constructor(
    private prisma: PrismaClient,
    private configuration = new ConfigurationService(prisma),
  ) {}
  async create(
    input: {
      facilityId?: string;
      zoneId?: string;
      zoneVersionId?: string;
      purpose: string;
      referenceTime: string;
      evaluationContextId?: string;
    },
    ctx: {
      tenantId: string;
      actorUserId: string;
      correlationId?: string;
      causationId?: string;
    },
  ) {
    const referenceTime = new Date(input.referenceTime);
    if (Number.isNaN(referenceTime.getTime()))
      throw new ReasoningError("Invalid reference time", 422);
    const bundle = await this.configuration.createBundle(
      `Reasoning ${referenceTime.toISOString()}`,
      {
        tenantId: ctx.tenantId,
        facilityId: input.facilityId,
        zoneId: input.zoneId,
        process: "REASONING",
        purpose: input.purpose,
        environment: process.env.NODE_ENV ?? "development",
        referenceTime,
      },
    );
    return this.prisma.$transaction(async (tx) => {
      const e = await tx.reasoningEpisode.create({
        data: {
          tenantId: ctx.tenantId,
          facilityId: input.facilityId,
          zoneId: input.zoneId,
          zoneVersionId: input.zoneVersionId,
          purpose: input.purpose,
          referenceTime,
          configurationBundleId: bundle.id,
          evaluationContextId: input.evaluationContextId,
          status: "PENDING",
          methodVersion: METHOD,
          createdBy: ctx.actorUserId,
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "ReasoningEpisodeCreated",
          eventVersion: 1,
          subject: `reasoning:${e.id}`,
          payload: { episodeId: e.id },
          occurredAt: new Date(),
        },
      });
      return e;
    });
  }
  async assemble(id: string, tenantId: string) {
    return this.prisma.$transaction(async (tx) => {
      const ep = await tx.reasoningEpisode.findFirst({
        where: { id, tenantId },
        include: { configurationBundle: true },
      });
      if (!ep) throw new ReasoningError("Episode not found", 404);
      if (ep.status !== "PENDING")
        throw new ReasoningError("Episode already assembled", 409);
      await tx.reasoningEpisode.update({
        where: { id },
        data: { status: "ASSEMBLING_BASIS" },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "ReasoningStarted",
          eventVersion: 1,
          subject: `reasoning:${id}`,
          payload: { episodeId: id },
          occurredAt: new Date(),
        },
      });
      const evalWhere = ep.evaluationContextId
        ? { contextId: ep.evaluationContextId }
        : {
            context: {
              tenantId,
              facilityId: ep.facilityId,
              zoneId: ep.zoneId,
              purpose: ep.purpose,
            },
          };
      const evals = await tx.evaluationResult.findMany({
        where: evalWhere,
        include: {
          evidence: { include: { observation: true } },
          context: true,
        },
      });
      for (const r of evals) {
        const e = r.evidence;
        let membership = "INCLUDED",
          reason = "INCLUDED_ELIGIBLE";
        const lim: string[] = [];
        if (e.lifecycle === "SUPERSEDED") {
          membership = "EXCLUDED";
          reason = "SUPERSEDED";
        } else if (e.observation.lifecycle === "WITHDRAWN") {
          membership = "EXCLUDED";
          reason = "WITHDRAWN";
        } else if (ep.facilityId && e.facilityId !== ep.facilityId) {
          membership = "EXCLUDED";
          reason = "TARGET_MISMATCH";
        } else if (ep.zoneId && e.zoneId !== ep.zoneId) {
          membership = "EXCLUDED";
          reason = "TARGET_MISMATCH";
        } else if (e.purpose !== ep.purpose) {
          membership = "EXCLUDED";
          reason = "WRONG_PURPOSE";
        } else if (r.status === "COMPLETED_WITH_LIMITATIONS") {
          membership = "INCLUDED_WITH_LIMITATION";
          reason = "INCLUDED_ELIGIBLE";
          lim.push(...r.reasons);
        }
        await tx.currentEvidenceMembership.create({
          data: {
            episodeId: id,
            evidenceId: e.id,
            evaluationResultId: r.id,
            membership,
            reasonCode: reason,
            limitations: lim,
          },
        });
        if (membership === "EXCLUDED")
          await tx.evidenceExclusion.create({
            data: { episodeId: id, evidenceId: e.id, reasonCode: reason },
          });
      }
      return tx.reasoningEpisode.update({
        where: { id },
        data: { assembledAt: new Date() },
      });
    });
  }
  async freeze(id: string, tenantId: string) {
    return this.prisma.$transaction(async (tx) => {
      const ep = await tx.reasoningEpisode.findFirst({
        where: { id, tenantId },
        include: { configurationBundle: true, memberships: true },
      });
      if (!ep) throw new ReasoningError("Episode not found", 404);
      if (ep.frozenAt) throw new ReasoningError("Basis already frozen", 409);
      const included = ep.memberships.filter(
        (m) => m.membership !== "EXCLUDED",
      );
      const dep = await tx.dependencyRelation.findMany({
        where: {
          contextId: ep.evaluationContextId ?? undefined,
          leftEvidenceId: { in: included.map((x) => x.evidenceId) },
        },
      });
      const conf = await tx.conflictRelation.findMany({
        where: {
          contextId: ep.evaluationContextId ?? undefined,
          leftEvidenceId: { in: included.map((x) => x.evidenceId) },
        },
      });
      const frozenAt = new Date();
      const content = {
        evidenceIds: included.map((x) => x.evidenceId).sort(),
        evaluationResultIds: included
          .flatMap((x) => (x.evaluationResultId ? [x.evaluationResultId] : []))
          .sort(),
        dependencyRelationIds: dep.map((x) => x.id).sort(),
        conflictRelationIds: conf.map((x) => x.id).sort(),
        configurationBundleHash: ep.configurationBundle.contentHash,
      };
      await tx.reasoningBasisSnapshot.create({
        data: {
          episodeId: id,
          ...content,
          contentHash: hash(content),
          frozenAt,
        },
      });
      await tx.reasoningEpisode.update({
        where: { id },
        data: { status: "BASIS_FROZEN", frozenAt },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "ReasoningBasisFrozen",
          eventVersion: 1,
          subject: `reasoning:${id}`,
          payload: { episodeId: id, basisHash: hash(content) },
          occurredAt: frozenAt,
        },
      });
      return content;
    });
  }
  private vector(
    e: any,
    capacity: number | undefined,
  ): { vector: SupportVector; method: string; basis: any } {
    const val = e.normalizedValue as any;
    if (
      e.qualifiedSemantics.includes("CANDIDATE") ||
      typeof val?.state === "string"
    ) {
      const s = String(val?.state ?? val) as any;
      if (!STATES.includes(s))
        throw new ReasoningError("Unsupported candidate state", 422, "NO_S5");
      return { vector: oneHot(s), method: "ONE_HOT", basis: { state: s } };
    }
    const ratio = Number(val?.occupancyRatio ?? val?.ratio);
    if (Number.isFinite(ratio))
      return {
        vector: oneHot(stateForRatio(ratio)),
        method: "OCCUPANCY_RATIO",
        basis: { ratio },
      };
    const occupied = Number(val?.occupied ?? val?.value);
    if (Number.isFinite(occupied) && capacity && capacity > 0) {
      const ratio = occupied / capacity;
      return {
        vector: oneHot(stateForRatio(ratio)),
        method: "COUNT_WITH_CAPACITY",
        basis: { occupied, capacity, ratio },
      };
    }
    if (val?.probabilities) {
      const v = normalizeVector({
        S1: Number(val.probabilities.S1 ?? 0),
        S2: Number(val.probabilities.S2 ?? 0),
        S3: Number(val.probabilities.S3 ?? 0),
        S4: Number(val.probabilities.S4 ?? 0),
      });
      return { vector: v, method: "PROBABILISTIC", basis: {} };
    }
    throw new ReasoningError(
      "Evidence cannot be translated",
      422,
      "SUPPORT_TRANSLATION_FAILED",
    );
  }
  async calculate(id: string, tenantId: string) {
    return this.prisma.$transaction(async (tx) => {
      const ep = await tx.reasoningEpisode.findFirst({
        where: { id, tenantId },
        include: {
          basisSnapshot: true,
          memberships: {
            where: { membership: { not: "EXCLUDED" } },
            include: { evidence: true, evaluationResult: true },
          },
          configurationBundle: true,
        },
      });
      if (!ep) throw new ReasoningError("Episode not found", 404);
      if (!ep.basisSnapshot || ep.status !== "BASIS_FROZEN")
        throw new ReasoningError("Basis must be frozen", 409);
      await tx.reasoningEpisode.update({
        where: { id },
        data: { status: "EVALUATING_CONTRIBUTIONS" },
      });
      const capacity = ep.zoneId
        ? await tx.zoneCapacityVersion.findFirst({
            where: {
              zoneId: ep.zoneId,
              lifecycle: "ACTIVE",
              effectiveFrom: { lte: ep.referenceTime },
              OR: [
                { effectiveUntil: null },
                { effectiveUntil: { gt: ep.referenceTime } },
              ],
            },
            orderBy: { effectiveFrom: "desc" },
          })
        : null;
      const dep = await tx.dependencyRelation.findMany({
        where: { contextId: ep.evaluationContextId ?? undefined },
      });
      const parent = new Map<string, string>();
      const find = (x: string): string => {
        const p = parent.get(x);
        if (!p) {
          parent.set(x, x);
          return x;
        }
        if (p === x) return x;
        const r = find(p);
        parent.set(x, r);
        return r;
      };
      const union = (a: string, b: string) => {
        const ra = find(a),
          rb = find(b);
        if (ra !== rb) parent.set(rb, ra);
      };
      for (const m of ep.memberships) find(m.evidenceId);
      for (const d of dep) union(d.leftEvidenceId, d.rightEvidenceId);
      const groups = new Map<string, typeof ep.memberships>();
      for (const m of ep.memberships) {
        const k = find(m.evidenceId);
        groups.set(k, [...(groups.get(k) ?? []), m]);
      }
      const calc: { contribution: number; vector: SupportVector }[] = [];
      for (const [key, members] of groups) {
        const influences = members.map((m) =>
          Number(m.evaluationResult?.potentialInfluence ?? 0),
        );
        const capped = capGroup(influences);
        const g = await tx.dependencyGroup.create({
          data: {
            episodeId: id,
            groupKey: key,
            groupType: members.length > 1 ? "DEPENDENT" : "INDEPENDENT",
            cap: capped.cap,
            methodVersion: METHOD,
          },
        });
        for (let i = 0; i < members.length; i++) {
          const m = members[i];
          if (!m || !m.evaluationResult) continue;
          const ev = m.evidence,
            res = m.evaluationResult;
          const sv = this.vector(
            ev,
            capacity ? Number(capacity.capacity) : undefined,
          );
          const allocation = capped.allocations[i] ?? 0;
          const influence = influences[i] ?? 0;
          await tx.dependencyGroupMembership.create({
            data: {
              groupId: g.id,
              evidenceId: ev.id,
              basis: {
                dependencyCount: members.length - 1,
              } as Prisma.InputJsonValue,
            },
          });
          await tx.evidenceSupportVector.create({
            data: {
              episodeId: id,
              evidenceId: ev.id,
              s1: sv.vector.S1,
              s2: sv.vector.S2,
              s3: sv.vector.S3,
              s4: sv.vector.S4,
              translationMethod: sv.method,
              basis: sv.basis as Prisma.InputJsonValue,
              integrityHash: hash({ id, ev: ev.id, v: sv.vector }),
            },
          });
          const conflict = await tx.conflictRelation.findFirst({
            where: {
              contextId: ep.evaluationContextId ?? undefined,
              OR: [{ leftEvidenceId: ev.id }, { rightEvidenceId: ev.id }],
            },
            orderBy: { severity: "desc" },
          });
          const conflictAdj =
            conflict?.severity === "SEVERE"
              ? 0.75
              : conflict?.severity === "MODERATE"
                ? 0.9
                : 1;
          const coverageAdj = Number(res.coverageFraction ?? 1);
          const final = allocation * conflictAdj * coverageAdj;
          await tx.effectiveContribution.create({
            data: {
              episodeId: id,
              evidenceId: ev.id,
              evaluationResultId: res.id,
              dependencyGroupId: g.id,
              potentialInfluence: influence,
              dependencyAdjustment: influence ? allocation / influence : 1,
              redundancyAdjustment: 1,
              conflictAdjustment: conflictAdj,
              coverageAdjustment: coverageAdj,
              finalValue: final,
              reasons: [
                members.length > 1
                  ? "DEPENDENCY_GROUP_CAP"
                  : "INDEPENDENT_GROUP",
                ...(conflict ? [`CONFLICT_${conflict.severity}`] : []),
              ],
              methodVersion: METHOD,
            },
          });
          calc.push({ contribution: final, vector: sv.vector });
        }
      }
      const agg = aggregate(calc),
        met = metrics(agg);
      for (const s of STATES)
        await tx.candidateStateAggregateSupport.create({
          data: { episodeId: id, state: s, value: agg[s] },
        });
      if (met.normalized)
        for (const s of STATES)
          await tx.candidateStateNormalizedSupport.create({
            data: { episodeId: id, state: s, value: met.normalized[s] },
          });
      const diags = [
        {
          code: "TOTAL_SUPPORT",
          value: Object.values(agg).reduce((a, b) => a + b, 0),
        },
        { code: "TOP_STATE", value: met.topState ?? null },
        { code: "SUPPORT_MARGIN", value: met.margin ?? null },
        { code: "NORMALIZED_ENTROPY", value: met.entropy ?? null },
        { code: "TIE", value: met.tie },
        { code: "NORMALIZED_SUPPORT_UNDEFINED", value: !met.normalized },
      ];
      for (const d of diags)
        await tx.reasoningDiagnostic.create({
          data: {
            episodeId: id,
            code: d.code,
            value: d.value as Prisma.InputJsonValue,
          },
        });
      const calculatedAt = new Date();
      await tx.reasoningEpisode.update({
        where: { id },
        data: { status: "ASSESSING_SUFFICIENCY", calculatedAt },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "EffectiveContributionsCalculated",
          eventVersion: 1,
          subject: `reasoning:${id}`,
          payload: {
            episodeId: id,
            entropy: met.entropy,
            margin: met.margin,
            topState: met.topState,
          },
          occurredAt: calculatedAt,
        },
      });
      return { aggregate: agg, ...met, status: "ASSESSING_SUFFICIENCY" };
    });
  }
  get(id: string, tenantId: string) {
    return this.prisma.reasoningEpisode.findFirst({
      where: { id, tenantId },
      include: {
        configurationBundle: true,
        basisSnapshot: true,
        memberships: { include: { evidence: true, evaluationResult: true } },
        exclusions: true,
        dependencyGroups: { include: { memberships: true } },
        supportVectors: true,
        contributions: true,
        aggregateSupports: true,
        normalizedSupports: true,
        diagnostics: true,
        technicalFailure: true,
        sufficiencyResult: {
          include: {
            criteria: true,
            reasons: true,
            singleSourceFallback: true,
            technicalFailure: true,
          },
        },
      },
    });
  }
}
