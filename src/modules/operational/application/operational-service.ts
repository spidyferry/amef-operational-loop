import { randomUUID } from "node:crypto";
import { Prisma, type PrismaClient } from "@prisma/client";
import { ConfigurationService } from "@/modules/configuration/application/configuration-service";
import { evaluationService } from "@/modules/evaluation";
import {
  reasoningService,
  sufficiencyService,
  outcomeService,
} from "@/modules/reasoning";

const WINDOW_MS = 60_000,
  MAX_ATTEMPTS = 5;
export class OperationalError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
const floorMinute = (d: Date) =>
  new Date(Math.floor(d.getTime() / WINDOW_MS) * WINDOW_MS);
export class OperationalService {
  constructor(
    private prisma: PrismaClient,
    private configuration = new ConfigurationService(prisma),
  ) {}
  async openWindow(zoneId: string, tenantId: string, at = new Date()) {
    const zone = await this.prisma.parkingZone.findFirst({
      where: { id: zoneId, facility: { tenantId } },
      include: {
        facility: true,
        zoneVersions: {
          where: { lifecycle: "ACTIVE" },
          orderBy: { effectiveFrom: "desc" },
          take: 1,
        },
        operationalModes: {
          where: {
            effectiveFrom: { lte: at },
            OR: [{ effectiveUntil: null }, { effectiveUntil: { gt: at } }],
          },
          orderBy: { effectiveFrom: "desc" },
          take: 1,
        },
      },
    });
    if (!zone) throw new OperationalError("Zone not found", 404);
    const start = floorMinute(at),
      end = new Date(start.getTime() + WINDOW_MS),
      mode = zone.operationalModes[0]?.mode ?? "UNKNOWN_OPERATIONAL_MODE";
    const bundle = await this.configuration.createBundle(
      `Operational ${zoneId} ${end.toISOString()}`,
      {
        tenantId,
        facilityId: zone.facilityId,
        zoneId,
        process: "REASONING",
        purpose: "CURRENT_OPERATIONAL_ESTIMATION",
        environment: process.env.NODE_ENV ?? "development",
        referenceTime: end,
      },
    );
    return this.prisma.processingWindow.upsert({
      where: { zoneId_referenceTime: { zoneId, referenceTime: end } },
      update: {},
      create: {
        tenantId,
        facilityId: zone.facilityId,
        zoneId,
        zoneVersionId: zone.zoneVersions[0]?.id,
        windowStart: start,
        windowEnd: end,
        referenceTime: end,
        evidenceCutoff: end,
        configurationBundleId: bundle.id,
        operationalMode: mode,
        status: "OPEN",
      },
    });
  }
  async runWindow(
    windowId: string,
    tenantId: string,
    actorUserId: string,
    triggerType = "MANUAL",
  ) {
    const workerId = randomUUID();
    return this.prisma
      .$transaction(
        async (tx) => {
          const w = await tx.processingWindow.findFirst({
            where: { id: windowId, tenantId },
          });
          if (!w) throw new OperationalError("Window not found", 404);
          await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`operational:${w.zoneId}:${w.referenceTime.toISOString()}`}))`;
          const op = await tx.operationalEpisode.upsert({
            where: { processingWindowId: w.id },
            update: {},
            create: {
              tenantId,
              processingWindowId: w.id,
              zoneId: w.zoneId,
              referenceTime: w.referenceTime,
              status: "RUNNING",
              attemptCount: 1,
              startedAt: new Date(),
            },
          });
          await tx.operationalTrigger.create({
            data: {
              operationalEpisodeId: op.id,
              processingWindowId: w.id,
              triggerType,
              actorId: actorUserId,
              payload: { workerId },
            },
          });
          await tx.processingWindow.update({
            where: { id: w.id },
            data: { status: "CLOSED", closedAt: new Date() },
          });
          await tx.outboxEvent.create({
            data: {
              eventType: "ProcessingWindowClosed",
              eventVersion: 1,
              subject: `window:${w.id}`,
              payload: { windowId: w.id },
              occurredAt: new Date(),
            },
          });
          return { window: w, episode: op };
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      )
      .then(async ({ window, episode }) =>
        this.execute(episode.id, window, tenantId, actorUserId),
      );
  }
  private async step(
    episodeId: string,
    sequence: number,
    code: string,
    fn: () => Promise<any>,
  ) {
    const startedAt = new Date();
    await this.prisma.operationalExecutionStep.upsert({
      where: {
        operationalEpisodeId_sequence: {
          operationalEpisodeId: episodeId,
          sequence,
        },
      },
      update: { status: "RUNNING", startedAt },
      create: {
        operationalEpisodeId: episodeId,
        sequence,
        stepCode: code,
        status: "RUNNING",
        startedAt,
      },
    });
    try {
      const out = await fn();
      await this.prisma.operationalExecutionStep.update({
        where: {
          operationalEpisodeId_sequence: {
            operationalEpisodeId: episodeId,
            sequence,
          },
        },
        data: {
          status: "COMPLETED",
          completedAt: new Date(),
          outputReference: JSON.parse(JSON.stringify(out)),
        },
      });
      return out;
    } catch (e) {
      await this.prisma.operationalExecutionStep.update({
        where: {
          operationalEpisodeId_sequence: {
            operationalEpisodeId: episodeId,
            sequence,
          },
        },
        data: {
          status: "FAILED_TECHNICALLY",
          completedAt: new Date(),
          errorCode: "STEP_FAILED",
          errorMessage: e instanceof Error ? e.message : "Step failed",
        },
      });
      throw e;
    }
  }
  private async execute(
    episodeId: string,
    w: any,
    tenantId: string,
    actorUserId: string,
  ) {
    try {
      await this.prisma.outboxEvent.create({
        data: {
          eventType: "OperationalEpisodeStarted",
          eventVersion: 1,
          subject: `operational:${episodeId}`,
          payload: { episodeId },
          occurredAt: new Date(),
        },
      });
      const evidence = await this.step(episodeId, 1, "SELECT_EVIDENCE", () =>
        this.prisma.evidence.findMany({
          where: {
            tenantId,
            zoneId: w.zoneId,
            establishedAt: { lte: w.evidenceCutoff },
            representedTime: { gte: w.windowStart, lte: w.windowEnd },
            lifecycle: "ESTABLISHED",
          },
          select: { id: true },
        }),
      );
      await this.assessLate(w, tenantId);
      const context = await this.step(episodeId, 2, "EVALUATION", async () => {
        const c = await evaluationService.createContext(
          {
            facilityId: w.facilityId ?? undefined,
            zoneId: w.zoneId,
            zoneVersionId: w.zoneVersionId ?? undefined,
            purpose: "CURRENT_OPERATIONAL_ESTIMATION",
            referenceTime: w.referenceTime.toISOString(),
            evidenceIds: evidence.map((x: any) => x.id),
            currentContextSnapshot: {
              operationalMode: w.operationalMode,
              processingWindowId: w.id,
              evidenceIds: evidence.map((x: any) => x.id),
            },
          },
          { tenantId, actorUserId },
        );
        await evaluationService.execute(c.id, tenantId);
        return c;
      });
      const reasoning = await this.step(episodeId, 3, "REASONING", async () => {
        const r = await reasoningService.create(
          {
            facilityId: w.facilityId ?? undefined,
            zoneId: w.zoneId,
            zoneVersionId: w.zoneVersionId ?? undefined,
            purpose: "CURRENT_OPERATIONAL_ESTIMATION",
            referenceTime: w.referenceTime.toISOString(),
            evaluationContextId: context.id,
          },
          { tenantId, actorUserId },
        );
        await reasoningService.assemble(r.id, tenantId);
        await reasoningService.freeze(r.id, tenantId);
        await reasoningService.calculate(r.id, tenantId);
        return r;
      });
      await this.prisma.operationalEpisode.update({
        where: { id: episodeId },
        data: { reasoningEpisodeId: reasoning.id },
      });
      await this.step(episodeId, 4, "SUFFICIENCY", () =>
        sufficiencyService.assess(reasoning.id, tenantId),
      );
      const outcome = await this.step(episodeId, 5, "COMPLETE_OUTCOME", () =>
        outcomeService.complete(reasoning.id, tenantId),
      );
      await this.prisma.operationalEpisode.update({
        where: { id: episodeId },
        data: {
          status: "COMPLETED",
          outcomeType: outcome.type,
          outcomeId:
            (outcome as any).estimate?.id ??
            (outcome as any).safeAbstention?.id,
          completedAt: new Date(),
        },
      });
      await this.prisma.outboxEvent.create({
        data: {
          eventType: "OperationalEpisodeCompleted",
          eventVersion: 1,
          subject: `operational:${episodeId}`,
          payload: { episodeId, outcomeType: outcome.type },
          occurredAt: new Date(),
        },
      });
      return this.getEpisode(episodeId, tenantId);
    } catch (e) {
      const ep = await this.prisma.operationalEpisode.update({
        where: { id: episodeId },
        data: { status: "FAILED_TECHNICALLY" },
      });
      await this.prisma.operationalFailure.create({
        data: {
          operationalEpisodeId: episodeId,
          code: "ORCHESTRATION_FAILURE",
          message: e instanceof Error ? e.message : "Operational failure",
          details: {} as Prisma.InputJsonValue,
        },
      });
      await this.scheduleRetry(ep, e);
      await this.prisma.outboxEvent.create({
        data: {
          eventType: "OperationalEpisodeFailedTechnically",
          eventVersion: 1,
          subject: `operational:${episodeId}`,
          payload: { episodeId },
          occurredAt: new Date(),
        },
      });
      throw e;
    }
  }
  private async assessLate(w: any, tenantId: string) {
    const rows = await this.prisma.evidence.findMany({
      where: {
        tenantId,
        zoneId: w.zoneId,
        representedTime: { gte: w.windowStart, lte: w.windowEnd },
        establishedAt: { gt: w.evidenceCutoff },
      },
    });
    for (const e of rows)
      await this.prisma.lateArrivalAssessment.upsert({
        where: {
          processingWindowId_evidenceId: {
            processingWindowId: w.id,
            evidenceId: e.id,
          },
        },
        update: {},
        create: {
          tenantId,
          processingWindowId: w.id,
          evidenceId: e.id,
          representedTime: e.representedTime,
          availableTime: e.establishedAt,
          cutoff: w.evidenceCutoff,
          lateDurationMs: BigInt(
            e.establishedAt.getTime() - w.evidenceCutoff.getTime(),
          ),
          currentEligible: false,
          retrospectiveEligible: true,
          reasonCode: "AVAILABLE_AFTER_CUTOFF",
        },
      });
  }
  private async scheduleRetry(ep: any, error: unknown) {
    const attempt = ep.attemptCount;
    const dead = attempt >= MAX_ATTEMPTS;
    await this.prisma.operationalRetry.upsert({
      where: {
        operationalEpisodeId_attempt: { operationalEpisodeId: ep.id, attempt },
      },
      update: {},
      create: {
        operationalEpisodeId: ep.id,
        attempt,
        status: dead ? "DEAD_LETTER" : "SCHEDULED",
        nextAttemptAt: dead
          ? null
          : new Date(Date.now() + Math.pow(2, attempt) * 30_000),
        errorCode: "ORCHESTRATION_FAILURE",
        errorMessage: error instanceof Error ? error.message : "Failure",
        deadLetteredAt: dead ? new Date() : null,
      },
    });
  }
  listWindows(tenantId: string) {
    return this.prisma.processingWindow.findMany({
      where: { tenantId },
      orderBy: { referenceTime: "desc" },
      take: 100,
    });
  }
  getWindow(id: string, tenantId: string) {
    return this.prisma.processingWindow.findFirst({ where: { id, tenantId } });
  }
  listEpisodes(tenantId: string) {
    return this.prisma.operationalEpisode.findMany({
      where: { tenantId },
      orderBy: { referenceTime: "desc" },
      take: 100,
    });
  }
  getEpisode(id: string, tenantId: string) {
    return this.prisma.operationalEpisode
      .findFirst({ where: { id, tenantId } })
      .then(async (e) =>
        e
          ? {
              ...e,
              steps: await this.prisma.operationalExecutionStep.findMany({
                where: { operationalEpisodeId: id },
                orderBy: { sequence: "asc" },
              }),
              retries: await this.prisma.operationalRetry.findMany({
                where: { operationalEpisodeId: id },
                orderBy: { attempt: "asc" },
              }),
              failures: await this.prisma.operationalFailure.findMany({
                where: { operationalEpisodeId: id },
              }),
            }
          : null,
      );
  }
  listLate(tenantId: string) {
    return this.prisma.lateArrivalAssessment.findMany({
      where: { tenantId },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  }
  async retry(id: string, tenantId: string, actorUserId: string) {
    const e = await this.prisma.operationalEpisode.findFirst({
      where: { id, tenantId },
    });
    if (!e) throw new OperationalError("Episode not found", 404);
    const w = await this.getWindow(e.processingWindowId, tenantId);
    if (!w) throw new OperationalError("Window not found", 404);
    await this.prisma.operationalEpisode.update({
      where: { id },
      data: { attemptCount: { increment: 1 }, status: "RUNNING" },
    });
    return this.execute(id, w, tenantId, actorUserId);
  }
}
