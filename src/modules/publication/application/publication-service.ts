import { createHash } from "node:crypto";
import { Prisma, PrismaClient } from "@prisma/client";

const labels: Record<string, string> = {
  S1: "Sangat Longgar",
  S2: "Masih Tersedia",
  S3: "Hampir Penuh",
  S4: "Penuh",
};
const hash = (v: unknown) =>
  createHash("sha256").update(JSON.stringify(v)).digest("hex");
const STALE_AFTER_SECONDS = 120;

export class PublicationService {
  constructor(private prisma: PrismaClient) {}

  async consumePending(limit = 50) {
    const events = await this.prisma.outboxEvent.findMany({
      where: {
        eventType: { in: ["EstimateProduced", "SafeAbstentionProduced"] },
      },
      orderBy: [{ occurredAt: "asc" }, { id: "asc" }],
      take: limit,
    });
    for (const event of events)
      await this.consumeEvent(event.id).catch(() => undefined);
    await this.markStale();
    return { processed: events.length };
  }

  async consumeEvent(eventId: string) {
    return this.prisma.$transaction(async (tx) => {
      const event = await tx.outboxEvent.findUnique({ where: { id: eventId } });
      if (!event) return null;
      const payloadHash = hash(event.payload);
      const existing = await tx.publicationInbox.findUnique({
        where: { eventId },
      });
      if (existing?.status === "PROCESSED") return { duplicate: true };
      await tx.publicationInbox.upsert({
        where: { eventId },
        update: {},
        create: { eventId, eventType: event.eventType, payloadHash },
      });
      const attempt = await tx.publicationAttempt.create({
        data: { eventId, attemptNumber: 1, status: "RUNNING" },
      });
      try {
        const p = event.payload as any;
        const isEstimate = event.eventType === "EstimateProduced";
        const source = isEstimate
          ? await tx.estimate.findUnique({ where: { id: p.estimateId } })
          : await tx.safeAbstention.findUnique({
              where: { id: p.safeAbstentionId },
            });
        if (!source || !source.zoneId)
          throw new Error("Authoritative outcome not found or has no Zone");
        const mode = await tx.operationalModeRecord.findFirst({
          where: {
            zoneId: source.zoneId,
            lifecycle: "ACTIVE",
            effectiveFrom: { lte: source.referenceTime },
            OR: [
              { effectiveUntil: null },
              { effectiveUntil: { gt: source.referenceTime } },
            ],
          },
          orderBy: { effectiveFrom: "desc" },
        });
        const record = await tx.publicationRecord.upsert({
          where: {
            sourceOutcomeType_sourceOutcomeId: {
              sourceOutcomeType: isEstimate ? "ESTIMATE" : "SAFE_ABSTENTION",
              sourceOutcomeId: source.id,
            },
          },
          update: {},
          create: {
            tenantId: source.tenantId,
            facilityId: source.facilityId,
            zoneId: source.zoneId,
            sourceOutcomeType: isEstimate ? "ESTIMATE" : "SAFE_ABSTENTION",
            sourceOutcomeId: source.id,
            referenceTime: source.referenceTime,
            operationalMode: mode?.mode ?? "UNKNOWN_OPERATIONAL_MODE",
            integrityHash: hash({ source: event.id, outcome: source.id }),
          },
        });
        const current = await tx.currentStatusProjection.findUnique({
          where: { zoneId: source.zoneId },
        });
        const newer =
          current?.referenceTime &&
          current.referenceTime > source.referenceTime;
        if (!newer) {
          const data: any = {
            tenantId: source.tenantId,
            facilityId: source.facilityId,
            canonicalOutcomeType: isEstimate ? "ESTIMATE" : "SAFE_ABSTENTION",
            presentationStatus: isEstimate ? "CURRENT" : "UNAVAILABLE",
            candidateState: isEstimate ? (source as any).candidateState : null,
            candidateStateLabel: isEstimate
              ? labels[(source as any).candidateState]
              : null,
            referenceTime: source.referenceTime,
            confidenceCategory: isEstimate
              ? (source as any).confidenceCategory
              : null,
            confidenceScore: isEstimate
              ? (source as any).confidenceScore
              : null,
            reasons: isEstimate
              ? (source as any).reasons
              : (source as any).insufficiencyReasons,
            limitations: isEstimate ? (source as any).limitations : [],
            operationalMode: mode?.mode ?? "UNKNOWN_OPERATIONAL_MODE",
            sourceOutcomeId: source.id,
            sourcePublicationId: record.id,
            sourceEventOccurredAt: event.occurredAt,
            projectedAt: new Date(),
            staleAt: null,
          };
          await tx.currentStatusProjection.upsert({
            where: { zoneId: source.zoneId },
            update: data,
            create: { ...data, zoneId: source.zoneId },
          });
          await tx.projectionUpdate.create({
            data: {
              zoneId: source.zoneId,
              publicationRecordId: record.id,
              previousOutcomeType: current?.canonicalOutcomeType,
              newOutcomeType: data.canonicalOutcomeType,
              previousReferenceTime: current?.referenceTime,
              newReferenceTime: source.referenceTime,
              action: current ? "REPLACED" : "CREATED",
              reason: "NEWER_OR_EQUAL_REFERENCE_TIME",
            },
          });
          await tx.outboxEvent.create({
            data: {
              eventType: "CurrentStatusUpdated",
              eventVersion: 1,
              subject: `zone:${source.zoneId}`,
              payload: {
                zoneId: source.zoneId,
                publicationRecordId: record.id,
              },
              occurredAt: new Date(),
            },
          });
        } else {
          await tx.projectionUpdate.create({
            data: {
              zoneId: source.zoneId,
              publicationRecordId: record.id,
              previousOutcomeType: current?.canonicalOutcomeType,
              newOutcomeType: isEstimate ? "ESTIMATE" : "SAFE_ABSTENTION",
              previousReferenceTime: current?.referenceTime,
              newReferenceTime: source.referenceTime,
              action: "IGNORED",
              reason: "OLDER_REFERENCE_TIME",
            },
          });
        }
        await tx.publicationAttempt.update({
          where: { id: attempt.id },
          data: {
            status: "COMPLETED",
            completedAt: new Date(),
            publicationRecordId: record.id,
          },
        });
        await tx.publicationInbox.update({
          where: { eventId },
          data: { status: "PROCESSED", processedAt: new Date() },
        });
        await tx.outboxEvent.create({
          data: {
            eventType: "OperationalOutcomePublished",
            eventVersion: 1,
            subject: `zone:${source.zoneId}`,
            payload: { publicationRecordId: record.id },
            occurredAt: new Date(),
          },
        });
        return record;
      } catch (error: any) {
        await tx.publicationAttempt.update({
          where: { id: attempt.id },
          data: {
            status: "FAILED",
            completedAt: new Date(),
            errorCode: "PUBLICATION_FAILED",
            errorMessage: String(error?.message ?? error),
          },
        });
        await tx.publicationTechnicalFailure.create({
          data: {
            sourceEventId: eventId,
            code: "PUBLICATION_FAILED",
            message: String(error?.message ?? error),
            details: { eventType: event.eventType } as Prisma.InputJsonValue,
            nextAttemptAt: new Date(Date.now() + 60000),
          },
        });
        await tx.outboxEvent.create({
          data: {
            eventType: "PublicationFailedTechnically",
            eventVersion: 1,
            subject: `event:${eventId}`,
            payload: { eventId },
            occurredAt: new Date(),
          },
        });
        throw error;
      }
    });
  }

  async markStale(now = new Date()) {
    const rows = await this.prisma.currentStatusProjection.findMany({
      where: {
        canonicalOutcomeType: "ESTIMATE",
        presentationStatus: "CURRENT",
        referenceTime: { not: null },
      },
    });
    for (const row of rows) {
      const age = (now.getTime() - row.referenceTime!.getTime()) / 1000;
      const stale = age > STALE_AFTER_SECONDS;
      await this.prisma.stalenessAssessment.create({
        data: {
          zoneId: row.zoneId,
          projectionId: row.id,
          referenceTime: row.referenceTime,
          ageSeconds: age,
          staleAfterSeconds: STALE_AFTER_SECONDS,
          isStale: stale,
          configurationSource: {
            key: "publication.staleness",
            fallback: true,
            value: STALE_AFTER_SECONDS,
          },
        },
      });
      if (stale) {
        await this.prisma.currentStatusProjection.update({
          where: { id: row.id },
          data: { presentationStatus: "STALE", staleAt: now },
        });
        await this.prisma.outboxEvent.create({
          data: {
            eventType: "CurrentStatusMarkedStale",
            eventVersion: 1,
            subject: `zone:${row.zoneId}`,
            payload: { zoneId: row.zoneId, projectionId: row.id },
            occurredAt: now,
          },
        });
      }
    }
  }

  async current(zoneId: string) {
    const projection = await this.prisma.currentStatusProjection.findUnique({
      where: { zoneId },
    });
    const zone = await this.prisma.parkingZone.findUnique({
      where: { id: zoneId },
      include: { facility: true },
    });
    if (!zone) return null;
    const mode = await this.prisma.operationalModeRecord.findFirst({
      where: {
        zoneId,
        lifecycle: "ACTIVE",
        effectiveFrom: { lte: new Date() },
        OR: [{ effectiveUntil: null }, { effectiveUntil: { gt: new Date() } }],
      },
      orderBy: { effectiveFrom: "desc" },
    });
    if (!projection)
      return {
        zone: { id: zone.id, name: zone.name },
        facility: { id: zone.facility.id, name: zone.facility.name },
        outcome_type: "NO_OPERATIONAL_RECORD",
        presentation_status: "NO_RECORD",
        message: "Belum ada hasil operasional AMEF untuk Zona ini.",
        candidate_state: null,
        operational_mode: mode?.mode ?? "UNKNOWN_OPERATIONAL_MODE",
      };
    return {
      zone: { id: zone.id, name: zone.name },
      facility: { id: zone.facility.id, name: zone.facility.name },
      outcome_type: projection.canonicalOutcomeType,
      presentation_status: projection.presentationStatus,
      candidate_state: projection.candidateState,
      candidate_state_label: projection.candidateStateLabel,
      reference_time: projection.referenceTime,
      update_age_seconds: projection.referenceTime
        ? Math.max(
            0,
            Math.floor(
              (Date.now() - projection.referenceTime.getTime()) / 1000,
            ),
          )
        : null,
      confidence: projection.confidenceCategory
        ? {
            category: projection.confidenceCategory,
            score: projection.confidenceScore,
          }
        : null,
      reasons: projection.reasons,
      limitations: projection.limitations,
      operational_mode: mode?.mode ?? projection.operationalMode,
      source_outcome_id: projection.sourceOutcomeId,
    };
  }
}
