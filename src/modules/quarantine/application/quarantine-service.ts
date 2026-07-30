import { Prisma, type PrismaClient } from "@prisma/client";
import {
  addTriggerSchema,
  assignmentSchema,
  dedupKey,
  maintenanceSchema,
  openCaseSchema,
  resolutionSchema,
  stableHash,
} from "../domain";
export class QuarantineError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
const active = [
  "OPEN",
  "TRIAGED",
  "UNDER_REVIEW",
  "AWAITING_VALIDATION",
  "AWAITING_MAINTENANCE",
  "AWAITING_NEW_EVIDENCE",
] as const;
export class QuarantineService {
  constructor(private prisma: PrismaClient) {}
  async open(
    raw: unknown,
    ctx: {
      tenantId: string;
      actorUserId?: string;
      correlationId?: string;
      causationId?: string;
    },
  ) {
    const x = openCaseSchema.parse(raw);
    const zone = await this.prisma.parkingZone.findFirst({
      where: { id: x.zoneId, facility: { tenantId: ctx.tenantId } },
    });
    if (!zone) throw new QuarantineError("Zone not found", 404);
    const key = dedupKey(x);
    const existing = await this.prisma.quarantineCase.findFirst({
      where: {
        tenantId: ctx.tenantId,
        deduplicationKey: key,
        status: { in: [...active] },
      },
    });
    if (existing) return this.addTrigger(existing.id, x, ctx);
    const snapshot = await this.snapshot(
      x.zoneId,
      x.referenceTime,
      x.triggerType,
      x.sourceId,
      ctx.tenantId,
    );
    return this.prisma.$transaction(async (tx) => {
      const c = await tx.quarantineCase.create({
        data: {
          tenantId: ctx.tenantId,
          zoneId: x.zoneId,
          status: "OPEN",
          priority: x.priority,
          deduplicationKey: key,
          referenceTime: x.referenceTime,
          sourceAnomalyKey: x.sourceAnomalyKey,
          openedBy: ctx.actorUserId,
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
        },
      });
      await tx.quarantineTrigger.create({
        data: {
          caseId: c.id,
          triggerType: x.triggerType,
          sourceType: x.sourceType,
          sourceId: x.sourceId,
          severity: x.severity,
          details: x.details as Prisma.InputJsonValue,
        },
      });
      await tx.quarantineCaseSnapshot.create({
        data: {
          caseId: c.id,
          snapshot: snapshot as Prisma.InputJsonValue,
          integrityHash: stableHash(snapshot),
        },
      });
      await tx.quarantineStatusTransition.create({
        data: {
          caseId: c.id,
          toStatus: "OPEN",
          actorUserId: ctx.actorUserId,
          reason: x.triggerType,
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "QuarantineCaseOpened",
          eventVersion: 1,
          subject: `quarantine:${c.id}`,
          payload: { caseId: c.id, triggerType: x.triggerType },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
        },
      });
      return this.get(c.id, ctx.tenantId, true);
    });
  }
  async addTrigger(
    id: string,
    raw: unknown,
    ctx: {
      tenantId: string;
      actorUserId?: string;
      correlationId?: string;
      causationId?: string;
    },
  ) {
    const x = addTriggerSchema.parse(raw);
    const c = await this.must(id, ctx.tenantId);
    await this.prisma.$transaction(async (tx) => {
      const prior = await tx.quarantineTrigger.findFirst({
        where: {
          caseId: id,
          triggerType: x.triggerType,
          sourceType: x.sourceType,
          sourceId: x.sourceId ?? null,
        },
      });
      if (prior)
        await tx.quarantineTrigger.update({
          where: { id: prior.id },
          data: {
            details: x.details as Prisma.InputJsonValue,
            severity: x.severity,
            triggeredAt: new Date(),
          },
        });
      else
        await tx.quarantineTrigger.create({
          data: {
            caseId: id,
            triggerType: x.triggerType,
            sourceType: x.sourceType,
            sourceId: x.sourceId,
            severity: x.severity,
            details: x.details as Prisma.InputJsonValue,
          },
        });
      await tx.outboxEvent.create({
        data: {
          eventType: "QuarantineTriggerAdded",
          eventVersion: 1,
          subject: `quarantine:${id}`,
          payload: { caseId: id, triggerType: x.triggerType },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
        },
      });
    });
    return this.get(c.id, ctx.tenantId, true);
  }
  async transition(
    id: string,
    toStatus: any,
    event: string,
    ctx: any,
    reason?: string,
  ) {
    const c = await this.must(id, ctx.tenantId);
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.quarantineCase.update({
        where: { id },
        data: {
          status: toStatus,
          closedAt:
            String(toStatus).startsWith("RESOLVED") ||
            ["EXPIRED", "CANCELLED"].includes(toStatus)
              ? new Date()
              : undefined,
        },
      });
      await tx.quarantineStatusTransition.create({
        data: {
          caseId: id,
          fromStatus: c.status,
          toStatus,
          actorUserId: ctx.actorUserId,
          reason,
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: event,
          eventVersion: 1,
          subject: `quarantine:${id}`,
          payload: { caseId: id, status: toStatus },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
        },
      });
      return updated;
    });
  }
  async assign(id: string, raw: unknown, ctx: any) {
    const x = assignmentSchema.parse(raw);
    await this.must(id, ctx.tenantId);
    return this.prisma.$transaction(async (tx) => {
      await tx.quarantineAssignment.updateMany({
        where: { caseId: id, active: true },
        data: { active: false, endedAt: new Date() },
      });
      const a = await tx.quarantineAssignment.create({
        data: {
          caseId: id,
          assignedUserId: x.assignedUserId,
          assignedBy: ctx.actorUserId,
          role: x.role,
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "QuarantineCaseAssigned",
          eventVersion: 1,
          subject: `quarantine:${id}`,
          payload: { caseId: id, assignmentId: a.id },
          occurredAt: new Date(),
        },
      });
      return a;
    });
  }
  async requestValidation(id: string, ctx: any) {
    await this.must(id, ctx.tenantId);
    await this.transition(
      id,
      "AWAITING_VALIDATION",
      "QuarantineValidationRequested",
      ctx,
      "VALIDATION_REQUESTED",
    );
    const task = await this.prisma.humanTask.create({
      data: {
        tenantId: ctx.tenantId,
        taskType: "RESEARCH_VALIDATION",
        status: "QUEUED",
        priority: 5,
        zoneId: (await this.must(id, ctx.tenantId)).zoneId,
        createdBy: ctx.actorUserId,
        correlationId: ctx.correlationId,
        causationId: id,
      },
    });
    return { case: await this.get(id, ctx.tenantId, true), task };
  }
  async requestMaintenance(id: string, raw: unknown, ctx: any) {
    const x = maintenanceSchema.parse(raw);
    const c = await this.must(id, ctx.tenantId);
    return this.prisma.$transaction(async (tx) => {
      await tx.quarantineCase.update({
        where: { id },
        data: { status: "AWAITING_MAINTENANCE" },
      });
      const m = await tx.maintenanceCase.create({
        data: {
          quarantineCaseId: id,
          tenantId: ctx.tenantId,
          zoneId: c.zoneId,
          cameraId: x.cameraId,
          reason: x.reason,
          createdBy: ctx.actorUserId,
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "QuarantineMaintenanceRequested",
          eventVersion: 1,
          subject: `quarantine:${id}`,
          payload: { caseId: id, maintenanceCaseId: m.id },
          occurredAt: new Date(),
        },
      });
      return { case: await this.get(id, ctx.tenantId, true), maintenance: m };
    });
  }
  async resolve(id: string, raw: unknown, ctx: any) {
    const x = resolutionSchema.parse(raw);
    await this.must(id, ctx.tenantId);
    return this.prisma.$transaction(async (tx) => {
      const r = await tx.quarantineResolution.create({
        data: {
          caseId: id,
          resolutionType: x.resolutionType,
          authoritativeReferenceType: x.authoritativeReferenceType,
          authoritativeReferenceId: x.authoritativeReferenceId,
          notes: x.notes,
          resolvedBy: ctx.actorUserId,
        },
      });
      await tx.quarantineCase.update({
        where: { id },
        data: { status: x.finalStatus, closedAt: new Date() },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "QuarantineCaseResolved",
          eventVersion: 1,
          subject: `quarantine:${id}`,
          payload: {
            caseId: id,
            resolutionId: r.id,
            resolutionType: x.resolutionType,
          },
          occurredAt: new Date(),
        },
      });
      return this.get(id, ctx.tenantId, true);
    });
  }
  async list(tenantId: string) {
    return this.prisma.quarantineCase.findMany({
      where: { tenantId },
      include: {
        triggers: true,
        assignments: { where: { active: true } },
        resolutions: true,
      },
      orderBy: { openedAt: "desc" },
      take: 100,
    });
  }
  async get(id: string, tenantId: string, sensitive = false) {
    return this.prisma.quarantineCase.findFirst({
      where: { id, tenantId },
      include: {
        triggers: true,
        snapshots: true,
        assignments: true,
        comments: true,
        attachments: true,
        resolutions: true,
        transitions: true,
        failures: true,
        maintenanceCases: { include: { actions: true, findings: true } },
      },
    });
  }
  async timeline(id: string, tenantId: string) {
    const c = await this.get(id, tenantId, true);
    if (!c) throw new QuarantineError("Case not found", 404);
    return {
      transitions: c.transitions,
      triggers: c.triggers,
      resolutions: c.resolutions,
      maintenance: c.maintenanceCases,
    };
  }
  async consumePending() {
    const events = await this.prisma.outboxEvent.findMany({
      where: {
        status: "PENDING",
        eventType: {
          in: [
            "SafeAbstentionProduced",
            "SufficiencyAssessed",
            "ConflictRelationEstablished",
            "ValidationComparisonCompleted",
            "CameraHealthChanged",
          ],
        },
      },
      orderBy: { recordedAt: "asc" },
      take: 50,
    });
    for (const e of events) {
      try {
        const p = e.payload as any;
        const zoneId = p.zoneId ?? p.targetZoneId;
        const triggerType =
          e.eventType === "SafeAbstentionProduced"
            ? "SAFE_ABSTENTION"
            : e.eventType === "ConflictRelationEstablished"
              ? "SEVERE_CONFLICT"
              : e.eventType === "ValidationComparisonCompleted"
                ? "VALIDATION_SEVERE_DIFFERENCE"
                : e.eventType === "CameraHealthChanged"
                  ? "CAMERA_OBSTRUCTION"
                  : "HIGH_ENTROPY";
        if (zoneId)
          await this.open(
            {
              zoneId,
              triggerType,
              referenceTime: p.referenceTime ?? e.occurredAt,
              sourceType: e.eventType,
              sourceId:
                p.safeAbstentionId ??
                p.conflictRelationId ??
                p.validationRecordId,
              details: p,
            },
            { tenantId: p.tenantId, causationId: e.id },
          );
      } catch (err) {
        await this.prisma.quarantineTechnicalFailure.create({
          data: {
            sourceEventId: e.id,
            code: "CONSUMER_FAILURE",
            message: err instanceof Error ? err.message : String(err),
          },
        });
      }
    }
    return events.length;
  }
  private async must(id: string, tenantId: string) {
    const c = await this.prisma.quarantineCase.findFirst({
      where: { id, tenantId },
    });
    if (!c) throw new QuarantineError("Case not found", 404);
    return c;
  }
  private async snapshot(
    zoneId: string,
    referenceTime: Date,
    triggerType: string,
    sourceId: string | undefined,
    tenantId: string,
  ) {
    const contexts = await this.prisma.evaluationContext.findMany({
      where: { tenantId, zoneId },
      select: { id: true },
      take: 100,
    });
    const contextIds = contexts.map((c) => c.id);
    const [zone, estimate, safe, mode, conflicts, deps] = await Promise.all([
      this.prisma.parkingZone.findFirst({
        where: { id: zoneId, facility: { tenantId } },
        include: {
          zoneVersions: { orderBy: { versionNumber: "desc" }, take: 1 },
        },
      }),
      this.prisma.estimate.findFirst({
        where: { tenantId, zoneId, referenceTime: { lte: referenceTime } },
        orderBy: { referenceTime: "desc" },
      }),
      this.prisma.safeAbstention.findFirst({
        where: { tenantId, zoneId, referenceTime: { lte: referenceTime } },
        orderBy: { referenceTime: "desc" },
      }),
      this.prisma.operationalModeRecord.findFirst({
        where: {
          zoneId,
          effectiveFrom: { lte: referenceTime },
          OR: [
            { effectiveUntil: null },
            { effectiveUntil: { gt: referenceTime } },
          ],
        },
        orderBy: { effectiveFrom: "desc" },
      }),
      contextIds.length
        ? this.prisma.conflictRelation.findMany({
            where: { contextId: { in: contextIds } },
            take: 20,
          })
        : Promise.resolve([]),
      contextIds.length
        ? this.prisma.dependencyRelation.findMany({
            where: { contextId: { in: contextIds } },
            take: 20,
          })
        : Promise.resolve([]),
    ]);
    return {
      triggerType,
      sourceId,
      zoneId,
      referenceTime: referenceTime.toISOString(),
      zoneVersionId: zone?.zoneVersions[0]?.id ?? null,
      estimateId: estimate?.id ?? null,
      safeAbstentionId: safe?.id ?? null,
      entropy: estimate?.normalizedEntropy ?? null,
      supportMargin: estimate?.supportMargin ?? null,
      conflictRelationIds: conflicts.map((x) => x.id),
      dependencyRelationIds: deps.map((x) => x.id),
      configurationBundleId:
        estimate?.configurationBundleId ?? safe?.configurationBundleId ?? null,
      operationalMode: mode?.mode ?? "UNKNOWN_OPERATIONAL_MODE",
      capturedAt: new Date().toISOString(),
    };
  }
}
