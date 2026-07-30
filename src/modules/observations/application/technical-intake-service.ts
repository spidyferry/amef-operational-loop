import { createHash } from "node:crypto";
import { Prisma, type PrismaClient } from "@prisma/client";
import {
  observationInputSchema,
  correctionInputSchema,
  withdrawalInputSchema,
  type ObservationInput,
} from "../domain/schemas";

const MAX_PAYLOAD_BYTES = 256 * 1024;
const SUPPORTED_MEDIA_TYPES = ["application/json"];

function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object")
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`)
      .join(",")}}`;
  return JSON.stringify(value);
}
function hash(value: unknown): string {
  return createHash("sha256").update(canonical(value)).digest("hex");
}

export class IntakeError extends Error {
  constructor(
    message: string,
    public status = 400,
    public code = "INTAKE_REJECTED",
  ) {
    super(message);
  }
}

export interface IntakeContext {
  tenantId: string;
  actorUserId: string;
  requestId?: string;
  correlationId?: string;
  causationId?: string;
  mediaType: string;
  payloadSize: number;
  idempotencyKey: string;
  remoteAddress?: string;
  userAgent?: string;
}

const includeGraph = {
  claims: true,
  targets: true,
  exposures: true,
  submissions: true,
  artifactReferences: true,
  correctionsFrom: true,
  correctionsTo: true,
  withdrawals: true,
} satisfies Prisma.ObservationInclude;

export class TechnicalIntakeService {
  constructor(private readonly prisma: PrismaClient) {}

  async record(raw: unknown, ctx: IntakeContext) {
    this.validateEnvelope(ctx);
    const input = observationInputSchema.parse(raw);
    const payloadHash = hash(input);
    const scope = `observation:${ctx.tenantId}`;
    const existing = await this.prisma.idempotencyRecord.findUnique({
      where: { scope_key: { scope, key: ctx.idempotencyKey } },
    });
    if (existing) {
      if (existing.payloadHash !== payloadHash)
        throw new IntakeError(
          "Idempotency key was already used with a different payload",
          409,
          "IDEMPOTENCY_CONFLICT",
        );
      if (existing.responseRef)
        return this.get(existing.responseRef, ctx.tenantId);
      throw new IntakeError(
        "Equivalent operation is still pending",
        409,
        "IDEMPOTENCY_PENDING",
      );
    }
    await this.validateReferences(input, ctx.tenantId);
    const integrityHash = hash({ ...input, tenantId: ctx.tenantId });
    return this.prisma.$transaction(async (tx) => {
      await tx.idempotencyRecord.create({
        data: {
          scope,
          key: ctx.idempotencyKey,
          payloadHash,
          status: "pending",
        },
      });
      const observation = await this.createObservation(
        tx,
        input,
        ctx,
        integrityHash,
      );
      await tx.outboxEvent.create({
        data: {
          eventType: "ObservationRecorded",
          eventVersion: 1,
          subject: `observation:${observation.id}`,
          payload: { observationId: observation.id, tenantId: ctx.tenantId },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
        },
      });
      await tx.idempotencyRecord.update({
        where: { scope_key: { scope, key: ctx.idempotencyKey } },
        data: {
          status: "completed",
          responseRef: observation.id,
          result: { observationId: observation.id },
          completedAt: new Date(),
        },
      });
      return observation;
    });
  }

  async correct(originalId: string, raw: unknown, ctx: IntakeContext) {
    const parsed = correctionInputSchema.parse(raw);
    const original = await this.get(originalId, ctx.tenantId);
    const key = ctx.idempotencyKey;
    const correction = await this.record(parsed.observation, {
      ...ctx,
      idempotencyKey: key,
    });
    await this.prisma.$transaction(async (tx) => {
      await tx.observationCorrectionRelation.create({
        data: {
          originalObservationId: original.id,
          correctionObservationId: correction.id,
          reasonCode: parsed.reasonCode,
          correctedFieldMapping: parsed.correctedFieldMapping,
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "ObservationCorrectionRecorded",
          eventVersion: 1,
          subject: `observation:${correction.id}`,
          payload: {
            originalObservationId: original.id,
            correctionObservationId: correction.id,
          },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
        },
      });
    });
    return this.get(correction.id, ctx.tenantId);
  }

  async withdraw(observationId: string, raw: unknown, ctx: IntakeContext) {
    const input = withdrawalInputSchema.parse(raw);
    await this.get(observationId, ctx.tenantId);
    return this.prisma.$transaction(async (tx) => {
      const withdrawal = await tx.observationWithdrawal.create({
        data: {
          observationId,
          actorUserId: ctx.actorUserId,
          reasonCode: input.reasonCode,
          notes: input.notes,
        },
      });
      await tx.observation.update({
        where: { id: observationId },
        data: { lifecycle: "WITHDRAWN" },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "ObservationWithdrawalRecorded",
          eventVersion: 1,
          subject: `observation:${observationId}`,
          payload: { observationId, withdrawalId: withdrawal.id },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
        },
      });
      return withdrawal;
    });
  }

  async get(id: string, tenantId: string) {
    const row = await this.prisma.observation.findFirst({
      where: { id, tenantId },
      include: includeGraph,
    });
    if (!row) throw new IntakeError("Observation not found", 404, "NOT_FOUND");
    return row;
  }

  async listAllForExplorer(take = 100) {
    return this.prisma.observation.findMany({
      include: {
        claims: true,
        targets: true,
        producer: true,
        withdrawals: true,
      },
      orderBy: { recordedTime: "desc" },
      take: Math.min(take, 100),
    });
  }

  async getForExplorer(id: string) {
    return this.prisma.observation.findUnique({
      where: { id },
      include: {
        claims: true,
        targets: true,
        producer: true,
        producerRegistration: true,
        submissions: true,
        exposures: true,
        artifactReferences: true,
        correctionsFrom: true,
        correctionsTo: true,
        withdrawals: true,
      },
    });
  }

  async list(
    tenantId: string,
    options: { producerId?: string; actorUserId?: string; take?: number } = {},
  ) {
    return this.prisma.observation.findMany({
      where: {
        tenantId,
        producerId: options.producerId,
        submissions: options.actorUserId
          ? { some: { actorUserId: options.actorUserId } }
          : undefined,
      },
      include: { claims: true, targets: true, withdrawals: true },
      orderBy: [{ recordedTime: "desc" }, { id: "desc" }],
      take: Math.min(options.take ?? 50, 100),
    });
  }

  private validateEnvelope(ctx: IntakeContext) {
    if (
      !SUPPORTED_MEDIA_TYPES.includes(
        (ctx.mediaType.split(";")[0] ?? "").trim(),
      )
    )
      throw new IntakeError(
        "Unsupported media type",
        415,
        "UNSUPPORTED_MEDIA_TYPE",
      );
    if (ctx.payloadSize > MAX_PAYLOAD_BYTES)
      throw new IntakeError(
        "Payload exceeds 256 KiB",
        413,
        "PAYLOAD_TOO_LARGE",
      );
    if (!ctx.idempotencyKey || ctx.idempotencyKey.length > 200)
      throw new IntakeError(
        "Valid Idempotency-Key header is required",
        400,
        "IDEMPOTENCY_KEY_REQUIRED",
      );
  }

  private async validateReferences(input: ObservationInput, tenantId: string) {
    const registration = await this.prisma.producerRegistration.findFirst({
      where: { id: input.producerRegistrationId, producerId: input.producerId },
      include: { producer: true },
    });
    if (!registration || registration.producer.tenantId !== tenantId)
      throw new IntakeError(
        "Producer registration is not available in this tenant",
        403,
        "PRODUCER_SCOPE_DENIED",
      );
    if (registration.status !== "ACTIVE")
      throw new IntakeError(
        "Producer registration is not active",
        422,
        "PRODUCER_INACTIVE",
      );
    if (input.zoneId) {
      const zone = await this.prisma.parkingZone.findFirst({
        where: { id: input.zoneId, facility: { tenantId } },
      });
      if (!zone)
        throw new IntakeError(
          "Target Zone does not exist in this tenant",
          422,
          "TARGET_UNRESOLVED",
        );
    }
    if (input.facilityId) {
      const facility = await this.prisma.facility.findFirst({
        where: { id: input.facilityId, tenantId },
      });
      if (!facility)
        throw new IntakeError(
          "Target Facility does not exist in this tenant",
          422,
          "TARGET_UNRESOLVED",
        );
    }
    if (input.contributorContext?.geofenceAssessmentId) {
      const assessment =
        await this.prisma.contributorGeofenceAssessment.findFirst({
          where: {
            id: input.contributorContext.geofenceAssessmentId,
            tenantId,
          },
        });
      if (!assessment)
        throw new IntakeError(
          "Geofence assessment is invalid",
          422,
          "GEOFENCE_ASSESSMENT_INVALID",
        );
    }
    if (input.artifactIds.length) {
      const count = await this.prisma.artifact.count({
        where: { id: { in: input.artifactIds }, tenantId },
      });
      if (count !== new Set(input.artifactIds).size)
        throw new IntakeError(
          "One or more Artifact references are invalid",
          422,
          "ARTIFACT_REFERENCE_INVALID",
        );
    }
  }

  private async createObservation(
    tx: Prisma.TransactionClient,
    input: ObservationInput,
    ctx: IntakeContext,
    integrityHash: string,
  ) {
    const target =
      input.facilityId || input.zoneId
        ? {
            create: {
              facilityId: input.facilityId,
              zoneId: input.zoneId,
              assertionType: "SUBMITTED_TARGET",
              assertedValue: {
                facilityId: input.facilityId,
                zoneId: input.zoneId,
              },
            },
          }
        : undefined;
    const row = await tx.observation.create({
      data: {
        tenantId: ctx.tenantId,
        producerId: input.producerId,
        producerRegistrationId: input.producerRegistrationId,
        observationMode: input.observationMode,
        originalRepresentation:
          input.originalRepresentation as Prisma.InputJsonValue,
        schemaVersion: input.schemaVersion,
        representedTime: new Date(input.representedTime),
        representedTimePrecision: input.representedTimePrecision,
        representedTimeUncertainty: input.representedTimeUncertaintySeconds,
        submittedTime: new Date(input.submittedTime),
        receivedTime: new Date(),
        purposeHints: input.purposeHints,
        correlationId: ctx.correlationId,
        causationId: ctx.causationId,
        requestId: ctx.requestId,
        integrityHash,
        targets: target,
        claims: {
          create: input.claims.map((c) => ({
            claimType: c.type,
            originalValue: c.originalValue as Prisma.InputJsonValue,
            normalizedValue: c.normalizedValue as
              Prisma.InputJsonValue | undefined,
            unit: c.unit,
            representedTime: new Date(
              c.representedTime ?? input.representedTime,
            ),
            producerConfidence: c.producerConfidence,
            uncertainty: c.uncertainty as Prisma.InputJsonValue | undefined,
            provenance: c.provenance as Prisma.InputJsonValue,
          })),
        },
        exposures: input.exposure
          ? {
              create: {
                exposureType: input.exposure.type,
                exposedValue: input.exposure.exposedValue as
                  Prisma.InputJsonValue | undefined,
                blindnessState: input.exposure.blindnessState,
              },
            }
          : undefined,
        submissions: {
          create: {
            idempotencyKey: ctx.idempotencyKey,
            actorUserId: ctx.actorUserId,
            payloadHash: hash(input),
            mediaType: ctx.mediaType,
            payloadSize: ctx.payloadSize,
            remoteAddress: ctx.remoteAddress,
            userAgent: ctx.userAgent,
            submittedAt: new Date(input.submittedTime),
            receivedAt: new Date(),
          },
        },
        artifactReferences: input.artifactIds.length
          ? { create: input.artifactIds.map((artifactId) => ({ artifactId })) }
          : undefined,
      },
      include: includeGraph,
    });
    if (input.contributorContext) {
      await tx.contributorSafetyAssessment.create({
        data: {
          tenantId: ctx.tenantId,
          actorUserId: ctx.actorUserId,
          observationId: row.id,
          decision: input.contributorContext.safetyDecision,
          motionState: input.contributorContext.motionState,
          speedMps: input.contributorContext.speedMps,
          source: input.contributorContext.source,
          limitationCodes: input.contributorContext.limitations,
          assessedAt: new Date(),
        },
      });
      if (input.contributorContext.geofenceAssessmentId) {
        await tx.contributorGeofenceAssessment.update({
          where: { id: input.contributorContext.geofenceAssessmentId },
          data: { observationId: row.id },
        });
      }
    }
    return row;
  }
}
