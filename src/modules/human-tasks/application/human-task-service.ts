import { Prisma, type PrismaClient } from "@prisma/client";
import {
  createHumanTaskSchema,
  assignmentSchema,
  physicalResponseSchema,
  cannotObserveSchema,
  declineUnsafeSchema,
} from "../domain/schemas";
import { technicalIntakeService } from "@/modules/observations";
export class HumanTaskError extends Error {
  constructor(
    message: string,
    public status = 400,
    public code = "HUMAN_TASK_ERROR",
  ) {
    super(message);
  }
}
const sensitiveFields = [
  "currentCandidateState",
  "modelOutput",
  "crowdConsensus",
  "topStateSupport",
  "entropy",
  "otherContributorAnswers",
];
export class HumanTaskService {
  constructor(private prisma: PrismaClient) {}
  async create(
    raw: unknown,
    ctx: {
      tenantId: string;
      actorUserId: string;
      correlationId?: string;
      causationId?: string;
    },
  ) {
    const x = createHumanTaskSchema.parse(raw);
    return this.prisma.$transaction(async (tx) => {
      const task = await tx.humanTask.create({
        data: {
          tenantId: ctx.tenantId,
          taskType: x.taskType,
          facilityId: x.facilityId,
          zoneId: x.zoneId,
          artifactId: x.artifactId,
          blindness: x.blindness,
          priority: x.priority,
          dueAt: x.dueAt ? new Date(x.dueAt) : undefined,
          expiresAt: x.expiresAt ? new Date(x.expiresAt) : undefined,
          createdBy: ctx.actorUserId,
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
          instructions: {
            create: x.instructions.map((instruction, i) => ({
              sequence: i + 1,
              instruction,
            })),
          },
          exposurePolicies: {
            create: {
              blindness: x.blindness,
              allowedFields:
                x.blindness === "BLIND" ? [] : ["target", "artifact"],
              prohibitedFields: x.blindness === "BLIND" ? sensitiveFields : [],
            },
          },
          transitions: {
            create: {
              toStatus: "CREATED",
              actorUserId: ctx.actorUserId,
              correlationId: ctx.correlationId,
              causationId: ctx.causationId,
            },
          },
        },
        include: { instructions: true, exposurePolicies: true },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "HumanTaskCreated",
          eventVersion: 1,
          subject: `human-task:${task.id}`,
          payload: { taskId: task.id, taskType: task.taskType },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
        },
      });
      return task;
    });
  }
  async assign(id: string, raw: unknown, ctx: any) {
    const x = assignmentSchema.parse(raw);
    return this.transition(
      id,
      "ASSIGNED",
      ctx,
      "HumanTaskAssigned",
      async (tx) => {
        await tx.humanTaskAssignment.updateMany({
          where: { taskId: id, status: "ACTIVE" },
          data: { status: "REASSIGNED", endedAt: new Date() },
        });
        await tx.humanTaskAssignment.create({
          data: {
            taskId: id,
            assigneeUserId: x.assigneeUserId,
            assignedBy: ctx.actorUserId,
            assignmentType: x.assignmentType,
          },
        });
      },
    );
  }
  async action(id: string, to: any, ctx: any, event: string, reason?: string) {
    return this.transition(id, to, ctx, event, undefined, reason);
  }
  async cannotObserve(id: string, raw: unknown, ctx: any) {
    const x = cannotObserveSchema.parse(raw);
    return this.transition(
      id,
      "CANNOT_OBSERVE",
      ctx,
      "HumanTaskCannotObserve",
      async (tx) => {
        await tx.humanTaskResponse.create({
          data: {
            taskId: id,
            responderUserId: ctx.actorUserId,
            responseType: "CANNOT_OBSERVE",
            payload: x,
          },
        });
      },
      x.reason,
    );
  }
  async declineUnsafe(id: string, raw: unknown, ctx: any) {
    const x = declineUnsafeSchema.parse(raw);
    return this.transition(
      id,
      "DECLINED_UNSAFE",
      ctx,
      "HumanTaskDeclinedUnsafe",
      async (tx) => {
        await tx.humanTaskResponse.create({
          data: {
            taskId: id,
            responderUserId: ctx.actorUserId,
            responseType: "DECLINE_UNSAFE",
            payload: x,
            limitationCodes: ["NO_PENALTY_UNSAFE_DECLINE"],
          },
        });
      },
      x.reasonCategory,
    );
  }
  async respondPhysical(id: string, raw: unknown, ctx: any) {
    const x = physicalResponseSchema.parse(raw);
    const task = await this.authorizedTask(id, ctx);
    if (
      ![
        "FIELD_ZONE_OBSERVATION",
        "FRAME_ANNOTATION",
        "CONFLICT_REVIEW",
        "SAFE_ABSTENTION_REVIEW",
        "DATASET_ANNOTATION",
        "RESEARCH_VALIDATION",
      ].includes(task.taskType)
    )
      throw new HumanTaskError(
        "Task does not accept a physical-condition response",
        422,
      );
    const producer = await this.prisma.producer.findFirst({
      where: {
        tenantId: ctx.tenantId,
        producerType:
          task.taskType === "FRAME_ANNOTATION"
            ? "FRAME_ANNOTATOR"
            : "PARKING_OFFICER",
      },
      include: { registrations: { where: { status: "ACTIVE" }, take: 1 } },
    });
    if (!producer || !producer.registrations[0])
      throw new HumanTaskError(
        "Active officer producer registration is required",
        422,
        "PRODUCER_UNAVAILABLE",
      );
    const claims: any[] = [];
    if (x.candidateState)
      claims.push({
        type: "CANDIDATE_STATE",
        originalValue: x.candidateState,
        normalizedValue: x.candidateState,
        representedTime: x.representedTime,
        uncertainty: x.uncertainty,
        provenance: { humanTaskId: id },
      });
    if (x.occupiedCount !== undefined)
      claims.push({
        type: "OCCUPIED_QUANTITY",
        originalValue: x.occupiedCount,
        normalizedValue: x.occupiedCount,
        unit: "VEHICLE",
        representedTime: x.representedTime,
        uncertainty: x.uncertainty,
        provenance: { humanTaskId: id },
      });
    if (x.vehicleClassCounts)
      for (const [k, v] of Object.entries(x.vehicleClassCounts))
        claims.push({
          type: "VEHICLE_CLASS_COUNT",
          originalValue: { vehicleClass: k, count: v },
          normalizedValue: v,
          unit: "VEHICLE",
          representedTime: x.representedTime,
          provenance: { humanTaskId: id },
        });
    if (x.visibility || x.obstruction)
      claims.push({
        type: "VISIBILITY_OR_OBSTRUCTION",
        originalValue: { visibility: x.visibility, obstruction: x.obstruction },
        representedTime: x.representedTime,
        provenance: { humanTaskId: id },
      });
    if (x.operationalNotes)
      claims.push({
        type: "OPERATIONAL_CONDITION_NOTE",
        originalValue: x.operationalNotes,
        representedTime: x.representedTime,
        provenance: { humanTaskId: id },
      });
    const observation = await technicalIntakeService.record(
      {
        producerId: producer.id,
        producerRegistrationId: producer.registrations[0].id,
        observationMode:
          task.taskType === "FRAME_ANNOTATION"
            ? "FRAME_ANNOTATION"
            : "OFFICER_FIELD_REPORT",
        originalRepresentation: { humanTaskId: id, response: x },
        schemaVersion: "human-task-response-v1",
        facilityId: task.facilityId ?? undefined,
        zoneId: task.zoneId ?? undefined,
        representedTime: x.representedTime,
        representedTimePrecision:
          task.taskType === "FRAME_ANNOTATION" ? "EXACT" : "USER_DECLARED",
        representedTimeUncertaintySeconds: 0,
        submittedTime: new Date().toISOString(),
        purposeHints: [
          "VALIDATION_REFERENCE",
          "CURRENT_OPERATIONAL_ESTIMATION",
        ],
        claims,
        artifactIds: task.artifactId ? [task.artifactId] : [],
        exposure: {
          type: "HUMAN_TASK",
          blindnessState: task.blindness,
          exposedValue: { taskId: id },
        },
        contributorContext: undefined,
      },
      {
        tenantId: ctx.tenantId,
        actorUserId: ctx.actorUserId,
        mediaType: "application/json",
        payloadSize: Buffer.byteLength(JSON.stringify(x)),
        idempotencyKey: `human-task:${id}:response:${ctx.actorUserId}`,
        correlationId: ctx.correlationId,
        causationId: id,
      },
    );
    return this.prisma.$transaction(async (tx) => {
      const response = await tx.humanTaskResponse.create({
        data: {
          taskId: id,
          responderUserId: ctx.actorUserId,
          responseType: "PHYSICAL_OBSERVATION",
          payload: x as any,
          representedTime: new Date(x.representedTime),
          annotationTime: new Date(),
          observationId: observation.id,
          limitationCodes:
            x.locationAssociation === "LOCATION_UNAVAILABLE"
              ? ["LOCATION_UNAVAILABLE"]
              : [],
        },
      });
      await tx.humanTask.update({
        where: { id },
        data: { status: "SUBMITTED" },
      });
      await tx.humanTaskStatusTransition.create({
        data: {
          taskId: id,
          fromStatus: task.status,
          toStatus: "SUBMITTED",
          actorUserId: ctx.actorUserId,
          correlationId: ctx.correlationId,
          causationId: id,
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "HumanResponseSubmitted",
          eventVersion: 1,
          subject: `human-task:${id}`,
          payload: {
            taskId: id,
            responseId: response.id,
            observationId: observation.id,
          },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
          causationId: id,
        },
      });
      return { response, observation };
    });
  }
  async get(id: string, ctx: any) {
    const t = await this.authorizedTask(id, ctx);
    const include: any = {
      assignments: true,
      instructions: true,
      targets: true,
      exposurePolicies: true,
      responses: true,
      attachments: true,
      transitions: true,
      failures: true,
    };
    const full = await this.prisma.humanTask.findUnique({
      where: { id },
      include,
    });
    if (!full) return null;
    if (t.blindness === "BLIND") return this.serverFilterBlind(full);
    return full;
  }
  async list(ctx: any, assignedOnly = false, history = false) {
    return this.prisma.humanTask.findMany({
      where: {
        tenantId: ctx.tenantId,
        assignments: assignedOnly
          ? { some: { assigneeUserId: ctx.actorUserId, status: "ACTIVE" } }
          : undefined,
        status: history
          ? {
              in: [
                "COMPLETED",
                "CANNOT_OBSERVE",
                "DECLINED_UNSAFE",
                "EXPIRED",
                "CANCELLED",
              ],
            }
          : undefined,
      },
      include: { assignments: true, responses: true },
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
      take: 100,
    });
  }
  private async authorizedTask(id: string, ctx: any) {
    const t = await this.prisma.humanTask.findFirst({
      where: { id, tenantId: ctx.tenantId },
      include: { assignments: true },
    });
    if (!t) throw new HumanTaskError("Task not found", 404);
    const assigned = t.assignments.some(
      (a) => a.assigneeUserId === ctx.actorUserId && a.status === "ACTIVE",
    );
    if (ctx.assignedOnly && !assigned)
      throw new HumanTaskError("Task is not assigned to this actor", 403);
    return t;
  }
  private serverFilterBlind<T extends Record<string, any>>(task: T): T {
    const copy = { ...task };
    for (const f of sensitiveFields) delete copy[f];
    return copy as T;
  }
  private async transition(
    id: string,
    to: any,
    ctx: any,
    event: string,
    extra?: (tx: Prisma.TransactionClient) => Promise<void>,
    reason?: string,
  ) {
    const task = await this.prisma.humanTask.findFirst({
      where: { id, tenantId: ctx.tenantId },
    });
    if (!task) throw new HumanTaskError("Task not found", 404);
    return this.prisma.$transaction(async (tx) => {
      if (extra) await extra(tx);
      const updated = await tx.humanTask.update({
        where: { id },
        data: { status: to },
      });
      await tx.humanTaskStatusTransition.create({
        data: {
          taskId: id,
          fromStatus: task.status,
          toStatus: to,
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
          subject: `human-task:${id}`,
          payload: { taskId: id, status: to },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
        },
      });
      return updated;
    });
  }
}
