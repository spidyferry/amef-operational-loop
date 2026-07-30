import { Prisma, type PrismaClient } from "@prisma/client";
import {
  importSchema,
  lifecycleActionSchema,
  resolveSchema,
  stableHash,
  trustSchema,
  clamp,
} from "../domain";
export class KnowledgeError extends Error {
  constructor(
    message: string,
    public status = 400,
    public code = "KNOWLEDGE_ERROR",
  ) {
    super(message);
  }
}
type Ctx = { tenantId: string; actorUserId: string; correlationId?: string };
const immutable = [
  "ACTIVE",
  "SUPERSEDED",
  "RETIRED",
  "RESTORED",
  "REJECTED",
  "EXPIRED",
  "DELETED_UNDER_POLICY",
];
export class KnowledgeService {
  constructor(private prisma: PrismaClient) {}
  async listItems(tenantId: string) {
    return this.prisma.knowledgeItem.findMany({
      where: { tenantId },
      include: { versions: { orderBy: { versionNumber: "desc" }, take: 1 } },
      orderBy: { createdAt: "desc" },
    });
  }
  async getItem(id: string, tenantId: string) {
    return this.prisma.knowledgeItem.findFirst({
      where: { id, tenantId },
      include: {
        versions: {
          orderBy: { versionNumber: "desc" },
          include: { approvals: true, activations: true },
        },
      },
    });
  }
  async getVersion(id: string, tenantId: string) {
    return this.prisma.knowledgeVersion.findFirst({
      where: { id, tenantId },
      include: { item: true, approvals: true, activations: true, usages: true },
    });
  }
  async versions(itemId: string, tenantId: string) {
    return this.prisma.knowledgeVersion.findMany({
      where: { itemId, tenantId },
      orderBy: { versionNumber: "desc" },
    });
  }
  async materializeLearningOutcome(learningOutcomeId: string, ctx: Ctx) {
    const o = await this.prisma.learningOutcome.findFirst({
      where: { id: learningOutcomeId, episode: { tenantId: ctx.tenantId } },
    });
    if (!o) throw new KnowledgeError("Learning outcome not found", 404);
    return this.prisma.$transaction(async (tx) => {
      const item = await tx.knowledgeItem.upsert({
        where: {
          tenantId_category_subjectType_subjectIdentity: {
            tenantId: ctx.tenantId,
            category: o.targetKnowledgeCategory as any,
            subjectType: "LEARNING_SUBJECT",
            subjectIdentity: o.subject,
          },
        },
        update: {},
        create: {
          tenantId: ctx.tenantId,
          category: o.targetKnowledgeCategory as any,
          subjectType: "LEARNING_SUBJECT",
          subjectIdentity: o.subject,
          ownerId: ctx.actorUserId,
          creationSource: "LEARNING",
        },
      });
      const max = await tx.knowledgeVersion.aggregate({
        where: { itemId: item.id },
        _max: { versionNumber: true },
      });
      const body = {
        statement: o.proposedStatement,
        structuredValue: o.structuredValue,
        scope: o.scope,
        applicability: o.applicability,
      };
      const v = await tx.knowledgeVersion.create({
        data: {
          tenantId: ctx.tenantId,
          itemId: item.id,
          versionNumber: (max._max.versionNumber ?? 0) + 1,
          statement: o.proposedStatement,
          structuredValue: o.structuredValue as Prisma.InputJsonValue,
          uncertainty: o.uncertainty,
          strength: o.strength,
          scope: o.scope as Prisma.InputJsonValue,
          applicability: o.applicability as Prisma.InputJsonValue,
          sourceLearningEpisodeId: o.episodeId,
          methodVersion: "learning-handoff-v1",
          proposedEffectiveTime: o.proposedEffectiveTime,
          integrityHash: stableHash(body),
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "KnowledgeVersionCreated",
          eventVersion: 1,
          subject: `knowledge-version:${v.id}`,
          payload: { knowledgeItemId: item.id, knowledgeVersionId: v.id },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
        },
      });
      return v;
    });
  }
  async createImport(raw: unknown, ctx: Ctx) {
    const x = importSchema.parse(raw);
    return this.prisma.$transaction(async (tx) => {
      const imp = await tx.knowledgeImport.create({
        data: {
          tenantId: ctx.tenantId,
          sourceSystem: x.sourceSystem,
          authority: x.authority,
          sourceVersion: x.sourceVersion,
          mapping: x.mapping as Prisma.InputJsonValue,
          integrityHash: stableHash(x.mapping),
          rationale: x.rationale,
          scope: x.scope as Prisma.InputJsonValue,
          limitations: x.limitations,
        },
      });
      const item = await tx.knowledgeItem.upsert({
        where: {
          tenantId_category_subjectType_subjectIdentity: {
            tenantId: ctx.tenantId,
            category: x.category as any,
            subjectType: x.subjectType,
            subjectIdentity: x.subjectIdentity,
          },
        },
        update: {},
        create: {
          tenantId: ctx.tenantId,
          category: x.category as any,
          subjectType: x.subjectType,
          subjectIdentity: x.subjectIdentity,
          ownerId: ctx.actorUserId,
          creationSource: "GOVERNED_IMPORT",
        },
      });
      const m = await tx.knowledgeVersion.aggregate({
        where: { itemId: item.id },
        _max: { versionNumber: true },
      });
      const v = await tx.knowledgeVersion.create({
        data: {
          tenantId: ctx.tenantId,
          itemId: item.id,
          versionNumber: (m._max.versionNumber ?? 0) + 1,
          statement: x.statement,
          structuredValue: x.structuredValue as Prisma.InputJsonValue,
          scope: x.scope as Prisma.InputJsonValue,
          applicability: {},
          sourceImportId: imp.id,
          methodVersion: "governed-import-v1",
          integrityHash: stableHash(x),
        },
      });
      return { import: imp, version: v };
    });
  }
  async transition(versionId: string, action: string, raw: unknown, ctx: Ctx) {
    const x = lifecycleActionSchema.parse(raw);
    const v = await this.getVersion(versionId, ctx.tenantId);
    if (!v) throw new KnowledgeError("Knowledge Version not found", 404);
    if (
      immutable.includes(v.lifecycle) &&
      !["supersede", "retire", "restore"].includes(action)
    )
      throw new KnowledgeError(
        "Knowledge Version immutable",
        409,
        "VERSION_IMMUTABLE",
      );
    return this.prisma.$transaction(async (tx) => {
      const now = new Date();
      let lifecycle: any = v.lifecycle;
      let event = "KnowledgeVersionSubmitted";
      if (action === "submit") {
        lifecycle = "CANDIDATE";
        await tx.knowledgeApproval.create({
          data: { versionId, submittedBy: ctx.actorUserId, submittedAt: now },
        });
      } else if (action === "approve") {
        lifecycle = "CANDIDATE";
        event = "KnowledgeVersionApproved";
        await tx.knowledgeApproval.updateMany({
          where: { versionId, status: "PENDING" },
          data: {
            status: "APPROVED",
            decidedBy: ctx.actorUserId,
            decidedAt: now,
            reason: x.reason,
          },
        });
      } else if (action === "reject") {
        lifecycle = "REJECTED";
        event = "KnowledgeVersionRejected";
        await tx.knowledgeApproval.updateMany({
          where: { versionId, status: "PENDING" },
          data: {
            status: "REJECTED",
            decidedBy: ctx.actorUserId,
            decidedAt: now,
            reason: x.reason,
          },
        });
      } else if (action === "schedule") {
        event = "KnowledgeVersionScheduled";
        await tx.knowledgeActivation.create({
          data: { versionId, scheduledFor: x.effectiveTime ?? now },
        });
      } else if (action === "activate") {
        const approved = await tx.knowledgeApproval.findFirst({
          where: { versionId, status: "APPROVED" },
        });
        if (!approved)
          throw new KnowledgeError(
            "Approval required",
            409,
            "APPROVAL_REQUIRED",
          );
        const active = await tx.knowledgeVersion.findFirst({
          where: {
            tenantId: ctx.tenantId,
            itemId: v.itemId,
            lifecycle: "ACTIVE",
            id: { not: versionId },
          },
        });
        if (active)
          throw new KnowledgeError(
            "Conflicting active version",
            409,
            "ACTIVE_SCOPE_CONFLICT",
          );
        lifecycle = "ACTIVE";
        event = "KnowledgeVersionActivated";
        await tx.knowledgeActivation.create({
          data: { versionId, activatedAt: now, activatedBy: ctx.actorUserId },
        });
      } else if (action === "supersede") {
        if (!x.successorVersionId)
          throw new KnowledgeError("successorVersionId required");
        lifecycle = "SUPERSEDED";
        event = "KnowledgeVersionSuperseded";
        await tx.knowledgeSupersession.create({
          data: {
            priorVersionId: versionId,
            successorVersionId: x.successorVersionId,
            reason: x.reason ?? "SUPERSEDED",
          },
        });
      } else if (action === "retire") {
        lifecycle = "RETIRED";
        event = "KnowledgeVersionRetired";
        await tx.knowledgeRetirement.create({
          data: {
            versionId,
            reason: x.reason ?? "RETIRED",
            retiredBy: ctx.actorUserId,
          },
        });
      } else if (action === "restore") {
        lifecycle = "RESTORED";
        event = "KnowledgeVersionRestored";
        await tx.knowledgeRestoration.create({
          data: {
            sourceVersionId: versionId,
            restoredVersionId: versionId,
            reason: x.reason ?? "RESTORED",
          },
        });
      }
      const updated = await tx.knowledgeVersion.update({
        where: { id: versionId },
        data: {
          lifecycle,
          submittedAt: action === "submit" ? now : v.submittedAt,
          actualEffectiveTime:
            action === "activate"
              ? (x.effectiveTime ?? now)
              : v.actualEffectiveTime,
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: event,
          eventVersion: 1,
          subject: `knowledge-version:${versionId}`,
          payload: { knowledgeVersionId: versionId, action },
          occurredAt: now,
          correlationId: ctx.correlationId,
        },
      });
      return updated;
    });
  }
  async resolve(raw: unknown, ctx: Ctx) {
    const x = resolveSchema.parse(raw);
    const candidates = await this.prisma.knowledgeVersion.findMany({
      where: {
        tenantId: ctx.tenantId,
        lifecycle: "ACTIVE",
        item: { category: x.category as any },
        actualEffectiveTime: { lte: x.referenceTime },
        OR: [
          { effectiveUntil: null },
          { effectiveUntil: { gt: x.referenceTime } },
        ],
      },
      include: { item: true },
    });
    const scored = candidates
      .map((v) => {
        const s: any = v.scope;
        let score = 0;
        if (s.zoneId && s.zoneId === x.zoneId) score += 80;
        if (s.facilityId && s.facilityId === x.facilityId) score += 40;
        if (s.producerId && s.producerId === x.producerId) score += 30;
        if (s.producerClass && s.producerClass === x.producerClass) score += 20;
        return { v, score };
      })
      .sort((a, b) => b.score - a.score || a.v.id.localeCompare(b.v.id));
    const accepted = scored.filter(
      (z) => z.score > 0 || Object.keys(z.v.scope as object).length === 0,
    );
    const rejected = scored
      .filter((z) => !accepted.includes(z))
      .map((z) => ({ versionId: z.v.id, reason: "SCOPE_MISMATCH" }));
    const payload = {
      input: x,
      accepted: accepted.map((z) => ({
        versionId: z.v.id,
        precedence: z.score,
      })),
      rejected,
    };
    const row = await this.prisma.knowledgeResolution.create({
      data: {
        tenantId: ctx.tenantId,
        category: x.category as any,
        input: x as any,
        applicableVersionIds: payload.accepted,
        rejectedVersions: rejected,
        precedence: payload.accepted,
        effectiveAt: x.referenceTime,
        method: "knowledge-scope-time-v1",
        resolutionHash: stableHash(payload),
      },
    });
    return {
      ...payload,
      resolutionId: row.id,
      resolutionHash: row.resolutionHash,
    };
  }
  async recordUsage(
    versionId: string,
    input: {
      processExecutionType: string;
      processExecutionId: string;
      purpose: string;
      useType: any;
      inputEffect: unknown;
      limitations?: string[];
      configurationBundleId?: string;
      resultReference: unknown;
    },
    ctx: Ctx,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const u = await tx.knowledgeUsage.create({
        data: {
          tenantId: ctx.tenantId,
          knowledgeVersionId: versionId,
          processExecutionType: input.processExecutionType,
          processExecutionId: input.processExecutionId,
          purpose: input.purpose,
          useType: input.useType,
          inputEffect: input.inputEffect as any,
          limitations: input.limitations ?? [],
          configurationBundleId: input.configurationBundleId,
          resultReference: input.resultReference as any,
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "KnowledgeUsageRecorded",
          eventVersion: 1,
          subject: `knowledge-usage:${u.id}`,
          payload: { knowledgeUsageId: u.id },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
        },
      });
      return u;
    });
  }
  async listUsage(tenantId: string) {
    return this.prisma.knowledgeUsage.findMany({
      where: { tenantId },
      include: { version: { include: { item: true } } },
      orderBy: { resolvedAt: "desc" },
      take: 200,
    });
  }
  async getUsage(id: string, tenantId: string) {
    return this.prisma.knowledgeUsage.findFirst({
      where: { id, tenantId },
      include: { version: { include: { item: true } } },
    });
  }
  async projectTrust(raw: unknown, ctx: Ctx) {
    const x = trustSchema.parse(raw);
    const producer = await this.prisma.producer.findFirst({
      where: { id: x.producerId, tenantId: ctx.tenantId },
    });
    if (!producer) throw new KnowledgeError("Producer not found", 404);
    const res = await this.resolve(
      {
        category: "PRODUCER_RELIABILITY",
        producerId: x.producerId,
        producerClass: x.producerClass,
        observationMode: x.observationMode,
        facilityId: x.facilityId,
        zoneId: x.zoneId,
        context: x.context,
        referenceTime: x.referenceTime,
        configurationBundleId: x.configurationBundleId,
      },
      ctx,
    );
    const versions = await this.prisma.knowledgeVersion.findMany({
      where: { id: { in: res.accepted.map((a: any) => a.versionId) } },
    });
    let value: number;
    let basis: string;
    let limitations: string[] = [];
    if (versions.length) {
      const vals = versions.map((v) =>
        Number((v.structuredValue as any)?.reliability ?? v.strength ?? 0.5),
      );
      value = vals.reduce((a, b) => a + b, 0) / vals.length;
      basis = "ACTIVE_KNOWLEDGE";
    } else {
      const defaults: Record<string, number> = {
        CAMERA: 0.8,
        MODEL_DEPLOYMENT: 0.8,
        PARKING_OFFICER: 0.85,
        HUMAN_CROWD: 0.6,
        ANONYMOUS_CROWD: 0.45,
      };
      value = defaults[x.producerClass ?? producer.producerType] ?? 0.5;
      basis = "CONFIGURATION_INITIALIZATION";
      limitations = ["NO_ACTIVE_KNOWLEDGE"];
    }
    return this.prisma.$transaction(async (tx) => {
      const p = await tx.trustProjection.create({
        data: {
          tenantId: ctx.tenantId,
          producerId: x.producerId,
          context: x.context as any,
          referenceTime: x.referenceTime,
          value: clamp(value),
          uncertainty: versions.length ? 0.15 : 0.3,
          basis,
          resolutionMethod: "contextual-trust-v1",
          configurationBundleId: x.configurationBundleId,
          expiresAt: new Date(x.referenceTime.getTime() + 3600000),
          limitations,
          components: {
            create: versions.map((v) => ({
              knowledgeVersionId: v.id,
              sourceType: "KNOWLEDGE",
              value: Number(
                (v.structuredValue as any)?.reliability ?? v.strength ?? 0.5,
              ),
              weight: 1 / versions.length,
              rationale: "Resolved active producer reliability knowledge",
            })),
          },
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "TrustProjectionCreated",
          eventVersion: 1,
          subject: `trust-projection:${p.id}`,
          payload: { trustProjectionId: p.id, producerId: x.producerId },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
        },
      });
      return p;
    });
  }
  async listTrust(tenantId: string) {
    return this.prisma.trustProjection.findMany({
      where: { tenantId },
      include: { components: { include: { knowledgeVersion: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
  }
  async getTrust(id: string, tenantId: string) {
    return this.prisma.trustProjection.findFirst({
      where: { id, tenantId },
      include: {
        components: { include: { knowledgeVersion: true } },
        histories: true,
      },
    });
  }
  async trustHistory(producerId: string, tenantId: string) {
    return this.prisma.trustProjection.findMany({
      where: { producerId, tenantId },
      include: { components: true },
      orderBy: { referenceTime: "desc" },
    });
  }
}
