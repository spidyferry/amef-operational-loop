import { Prisma, type PrismaClient } from "@prisma/client";
import {
  assessmentSchema,
  calculatePoints,
  opportunitySchema,
  policySchema,
  stableHash,
} from "../domain";
export class RewardError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
const activePolicy = (now: Date) => ({
  status: "ACTIVE",
  effectiveFrom: { lte: now },
  AND: [{ OR: [{ effectiveUntil: null }, { effectiveUntil: { gt: now } }] }],
});
export class RewardService {
  constructor(private prisma: PrismaClient) {}
  async createPolicy(raw: unknown, ctx: any) {
    const x = policySchema.parse(raw),
      last = await this.prisma.rewardPolicy.findFirst({
        where: { tenantId: ctx.tenantId, code: x.code },
        orderBy: { version: "desc" },
      }),
      data = {
        tenantId: ctx.tenantId,
        code: x.code,
        version: (last?.version ?? 0) + 1,
        scope: x.scope as Prisma.InputJsonValue,
        formula: x.formula as Prisma.InputJsonValue,
        cooldownPolicy: x.cooldownPolicy as Prisma.InputJsonValue,
        antiGamingPolicy: x.antiGamingPolicy as Prisma.InputJsonValue,
        effectiveFrom: new Date(),
        createdBy: ctx.actorUserId,
      };
    return this.prisma.rewardPolicy.create({
      data: { ...data, integrityHash: stableHash(data) },
    });
  }
  async policies(tenantId: string) {
    return this.prisma.rewardPolicy.findMany({
      where: { OR: [{ tenantId }, { tenantId: null }] },
      orderBy: [{ code: "asc" }, { version: "desc" }],
    });
  }
  async createOpportunity(raw: unknown, ctx: any) {
    const x = opportunitySchema.parse(raw),
      policy = await this.policy(ctx.tenantId),
      key = stableHash({
        zoneId: x.zoneId,
        triggerType: x.triggerType,
        sourceId: x.sourceId,
        startsAt: x.startsAt.toISOString().slice(0, 16),
      });
    const found = await this.prisma.rewardOpportunity.findUnique({
      where: { deduplicationKey: key },
    });
    if (found) return found;
    return this.prisma.$transaction(async (tx) => {
      const o = await tx.rewardOpportunity.create({
        data: {
          ...x,
          tenantId: ctx.tenantId,
          policyId: policy.id,
          deduplicationKey: key,
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "RewardOpportunityCreated",
          eventVersion: 1,
          subject: `reward-opportunity:${o.id}`,
          payload: {
            opportunityId: o.id,
            tenantId: ctx.tenantId,
            zoneId: o.zoneId,
          },
          occurredAt: new Date(),
        },
      });
      return o;
    });
  }
  async opportunities(tenantId: string) {
    return this.prisma.rewardOpportunity.findMany({
      where: { tenantId, status: "OPEN", expiresAt: { gt: new Date() } },
      include: { policy: true },
      orderBy: [{ priority: "desc" }, { expiresAt: "asc" }],
    });
  }
  async opportunity(id: string, tenantId: string) {
    return this.prisma.rewardOpportunity.findFirst({
      where: { id, tenantId },
      include: { policy: true },
    });
  }
  async assess(raw: unknown, ctx: any) {
    const x = assessmentSchema.parse(raw);
    const obs = await this.prisma.observation.findFirst({
      where: { id: x.observationId, tenantId: ctx.tenantId },
      include: {
        claims: true,
        exposures: true,
        targets: true,
        submissions: { orderBy: { submittedAt: "asc" } },
        producer: true,
        evidence: true,
      },
    });
    if (!obs) throw new RewardError("Observation not found", 404);
    const submission = obs.submissions[0];
    const owner = submission?.actorUserId;
    if (!owner)
      throw new RewardError("Observation has no contributor owner", 422);
    const policy = await this.policy(ctx.tenantId);
    const prior = await this.prisma.rewardEligibilityAssessment.findUnique({
      where: {
        observationId_policyId: { observationId: obs.id, policyId: policy.id },
      },
    });
    if (prior) return prior;
    const opp = x.opportunityId
      ? await this.opportunity(x.opportunityId, ctx.tenantId)
      : null;
    const q = await this.prisma.qualificationRecord.findFirst({
      where: {
        observationId: obs.id,
        outcome: { in: ["QUALIFIED", "QUALIFIED_WITH_LIMITATIONS"] },
      },
    });
    const target = obs.targets[0];
    const zoneId = target?.zoneId;
    const window = zoneId
      ? await this.prisma.processingWindow.findFirst({
          where: {
            zoneId,
            windowStart: { lte: obs.representedTime },
            windowEnd: { gt: obs.representedTime },
          },
          orderBy: { windowEnd: "desc" },
        })
      : null;
    const cls = obs.claims
      .map((c) => c.claimType)
      .sort()
      .join("+");
    const cooldown =
      window && zoneId
        ? await this.prisma.rewardCooldown.findUnique({
            where: {
              tenantId_contributorUserId_zoneId_processingWindowId_contributionClass:
                {
                  tenantId: ctx.tenantId,
                  contributorUserId: owner,
                  zoneId,
                  processingWindowId: window.id,
                  contributionClass: cls,
                },
            },
          })
        : null;
    const evidenceIds = obs.evidence.map((e) => e.id);
    const duplicate =
      evidenceIds.length > 0 &&
      Boolean(
        await this.prisma.dependencyRelation.findFirst({
          where: {
            dependencyType: "DUPLICATE_EQUIVALENT_REPORT",
            OR: [
              { leftEvidenceId: { in: evidenceIds } },
              { rightEvidenceId: { in: evidenceIds } },
            ],
          },
        }),
      );
    const geo = (obs.originalRepresentation as any)?.contributorContext
      ?.geofence;
    const safety = (obs.originalRepresentation as any)?.contributorContext
      ?.safety;
    const impossible = geo?.outcome === "OUTSIDE";
    const timely =
      Math.abs(
        (submission?.submittedAt.getTime() ?? obs.recordedTime.getTime()) -
          obs.representedTime.getTime(),
      ) <= 300000;
    const onSite =
      geo?.outcome === "INSIDE" || geo?.outcome === "NEAR_BOUNDARY";
    const metadataQuality = obs.claims.every((c) => c.provenance != null);
    const flags = {
      uncertainty: Boolean(opp),
      timely,
      onSite,
      taskCompleted: Boolean(x.humanTaskId),
      metadataQuality,
      duplicate,
      abuse: Boolean(impossible || safety?.restricted),
    };
    const formula = policy.formula as any;
    const points = calculatePoints(formula, flags);
    const eligible = Boolean(q) && !cooldown && !duplicate && !flags.abuse;
    const lifecycle = eligible ? "ELIGIBLE" : "NOT_ELIGIBLE";
    const reasons = [
      !q && "QUALIFICATION_NOT_SUCCESSFUL",
      cooldown && "COOLDOWN_ACTIVE",
      duplicate && "DUPLICATE_EQUIVALENT",
      flags.abuse && "ANTI_GAMING_REVIEW",
      eligible && "POLICY_CRITERIA_MET",
    ].filter(Boolean) as string[];
    const data = {
      tenantId: ctx.tenantId,
      contributorUserId: owner,
      producerId: obs.producerId,
      observationId: obs.id,
      qualificationRecordId: q?.id,
      humanTaskId: x.humanTaskId,
      policyId: policy.id,
      opportunityId: opp?.id,
      lifecycle,
      eligibilityInputs: {
        qualificationOutcome: q?.outcome,
        geofence: geo?.outcome,
        timely,
        opportunityType: opp?.triggerType,
      } as Prisma.InputJsonValue,
      formulaComponents: { ...flags, formula } as Prisma.InputJsonValue,
      points,
      reasons: reasons as Prisma.InputJsonValue,
      limitations: [] as Prisma.InputJsonValue,
      duplicateEquivalent: duplicate,
      cooldownBlocked: Boolean(cooldown),
      antiGamingFlags: {
        impossibleLocation: impossible,
        safetyRestriction: Boolean(safety?.restricted),
      } as Prisma.InputJsonValue,
    };
    return this.prisma.$transaction(async (tx) => {
      const a = await tx.rewardEligibilityAssessment.create({
        data: { ...data, integrityHash: stableHash(data) } as any,
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "RewardEligibilityAssessed",
          eventVersion: 1,
          subject: `reward-assessment:${a.id}`,
          payload: { assessmentId: a.id, eligible, tenantId: ctx.tenantId },
          occurredAt: new Date(),
        },
      });
      if (eligible) {
        const rd = {
          tenantId: ctx.tenantId,
          contributorUserId: owner,
          assessmentId: a.id,
          policyId: policy.id,
          opportunityId: opp?.id,
          sourceObservationId: obs.id,
          lifecycle: "PROVISIONALLY_APPROVED",
          amount: points,
          reason: opp
            ? `Useful contribution for ${opp.triggerType}`
            : "Useful contribution",
        };
        const r = await tx.rewardRecord.create({
          data: { ...rd, integrityHash: stableHash(rd) } as any,
        });
        if (window && zoneId)
          await tx.rewardCooldown.create({
            data: {
              tenantId: ctx.tenantId,
              contributorUserId: owner,
              zoneId,
              processingWindowId: window.id,
              contributionClass: cls,
              startsAt: window.windowStart,
              expiresAt: window.windowEnd,
              sourceRewardId: r.id,
            },
          });
        await tx.outboxEvent.create({
          data: {
            eventType: "RewardProvisionallyApproved",
            eventVersion: 1,
            subject: `reward:${r.id}`,
            payload: { rewardId: r.id, tenantId: ctx.tenantId },
            occurredAt: new Date(),
          },
        });
      }
      return a;
    });
  }
  async approve(id: string, ctx: any) {
    const r = await this.mustReward(id, ctx.tenantId);
    if (["ISSUED", "REVERSED"].includes(r.lifecycle)) return r;
    return this.prisma.$transaction(async (tx) => {
      const u = await tx.rewardRecord.update({
        where: { id },
        data: {
          lifecycle: "ISSUED",
          approvedBy: ctx.actorUserId,
          approvedAt: new Date(),
          issuedAt: new Date(),
        },
      });
      const ld = {
        tenantId: ctx.tenantId,
        contributorUserId: r.contributorUserId,
        rewardId: id,
        policyId: r.policyId,
        entryType: "CREDIT",
        amount: r.amount,
        reason: r.reason,
        sourceReferenceType: "REWARD",
        sourceReferenceId: id,
      };
      await tx.rewardLedgerEntry.create({
        data: { ...ld, integrityHash: stableHash(ld) } as any,
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "RewardIssued",
          eventVersion: 1,
          subject: `reward:${id}`,
          payload: { rewardId: id, tenantId: ctx.tenantId },
          occurredAt: new Date(),
        },
      });
      await this.updateImpact(tx, ctx.tenantId, r.contributorUserId);
      return u;
    });
  }
  async adjust(id: string, delta: number, reason: string, ctx: any) {
    const r = await this.mustReward(id, ctx.tenantId);
    return this.prisma.$transaction(async (tx) => {
      const a = await tx.rewardAdjustment.create({
        data: { rewardId: id, delta, reason, adjustedBy: ctx.actorUserId },
      });
      const ld = {
        tenantId: ctx.tenantId,
        contributorUserId: r.contributorUserId,
        rewardId: id,
        policyId: r.policyId,
        entryType: "ADJUSTMENT",
        amount: delta,
        reason,
        sourceReferenceType: "REWARD_ADJUSTMENT",
        sourceReferenceId: a.id,
      };
      await tx.rewardLedgerEntry.create({
        data: { ...ld, integrityHash: stableHash(ld) } as any,
      });
      await tx.rewardRecord.update({
        where: { id },
        data: { lifecycle: "ADJUSTED" },
      });
      return a;
    });
  }
  async reverse(id: string, reason: string, ctx: any) {
    const r = await this.mustReward(id, ctx.tenantId);
    const old = await this.prisma.rewardReversal.findUnique({
      where: { rewardId: id },
    });
    if (old) return old;
    return this.prisma.$transaction(async (tx) => {
      const rv = await tx.rewardReversal.create({
        data: { rewardId: id, reason, reversedBy: ctx.actorUserId },
      });
      const ld = {
        tenantId: ctx.tenantId,
        contributorUserId: r.contributorUserId,
        rewardId: id,
        policyId: r.policyId,
        entryType: "REVERSAL",
        amount: Number(r.amount) * -1,
        reason,
        sourceReferenceType: "REWARD_REVERSAL",
        sourceReferenceId: rv.id,
      };
      await tx.rewardLedgerEntry.create({
        data: { ...ld, integrityHash: stableHash(ld) } as any,
      });
      await tx.rewardRecord.update({
        where: { id },
        data: { lifecycle: "REVERSED" },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "RewardReversed",
          eventVersion: 1,
          subject: `reward:${id}`,
          payload: { rewardId: id },
          occurredAt: new Date(),
        },
      });
      return rv;
    });
  }
  async rewards(tenantId: string, userId?: string) {
    return this.prisma.rewardRecord.findMany({
      where: { tenantId, ...(userId ? { contributorUserId: userId } : {}) },
      include: { assessment: true, opportunity: true, ledgerEntries: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  }
  async reward(id: string, tenantId: string, userId?: string) {
    return this.prisma.rewardRecord.findFirst({
      where: { id, tenantId, ...(userId ? { contributorUserId: userId } : {}) },
      include: {
        assessment: true,
        opportunity: true,
        ledgerEntries: true,
        adjustments: true,
        reversals: true,
      },
    });
  }
  async ledger(tenantId: string, userId: string) {
    return this.prisma.rewardLedgerEntry.findMany({
      where: { tenantId, contributorUserId: userId },
      orderBy: [{ recordedAt: "desc" }, { id: "desc" }],
    });
  }
  async badges(tenantId: string, userId: string) {
    return this.prisma.contributorBadgeAward.findMany({
      where: { tenantId, contributorUserId: userId },
      include: { badge: true },
      orderBy: { awardedAt: "desc" },
    });
  }
  async impact(tenantId: string, userId: string) {
    return this.prisma.communityImpactRecord.findUnique({
      where: {
        tenantId_contributorUserId: { tenantId, contributorUserId: userId },
      },
    });
  }
  async consumePending() {
    const events = await this.prisma.outboxEvent.findMany({
      where: {
        status: "PENDING",
        eventType: {
          in: [
            "ObservationRecorded",
            "QualificationCompleted",
            "SafeAbstentionProduced",
            "QuarantineCaseOpened",
            "HumanTaskCompleted",
            "ValidationComparisonCompleted",
          ],
        },
      },
      orderBy: { recordedAt: "asc" },
      take: 50,
    });
    for (const e of events) {
      try {
        const p = e.payload as any;
        if (
          e.eventType === "SafeAbstentionProduced" ||
          e.eventType === "QuarantineCaseOpened"
        ) {
          const zoneId = p.zoneId ?? p.targetZoneId;
          if (zoneId && p.tenantId)
            await this.createOpportunity(
              {
                zoneId,
                purpose: "ADDITIONAL_INFORMATION",
                triggerType:
                  e.eventType === "SafeAbstentionProduced"
                    ? "SAFE_ABSTENTION"
                    : "HIGH_PRIORITY_QUARANTINE",
                priority: 5,
                maximumRewards: 20,
                expiresAt: new Date(Date.now() + 3600000),
                sourceType: e.eventType,
                sourceId: p.safeAbstentionId ?? p.caseId,
              },
              {
                tenantId: p.tenantId,
                actorUserId:
                  p.actorUserId ?? "00000000-0000-0000-0000-000000000000",
              },
            );
        }
        if (
          e.eventType === "QualificationCompleted" &&
          p.observationId &&
          p.tenantId
        )
          await this.assess(
            { observationId: p.observationId },
            { tenantId: p.tenantId },
          );
      } catch (err) {
        await this.prisma.rewardTechnicalFailure.create({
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
  private async policy(tenantId: string) {
    const now = new Date();
    const p = await this.prisma.rewardPolicy.findFirst({
      where: {
        AND: [{ OR: [{ tenantId }, { tenantId: null }] }, activePolicy(now)],
      },
      orderBy: [{ tenantId: "desc" }, { version: "desc" }],
    });
    if (!p) throw new RewardError("Active Reward Policy unavailable", 503);
    return p;
  }
  private async mustReward(id: string, tenantId: string) {
    const r = await this.prisma.rewardRecord.findFirst({
      where: { id, tenantId },
    });
    if (!r) throw new RewardError("Reward not found", 404);
    return r;
  }
  private async updateImpact(tx: any, tenantId: string, userId: string) {
    await tx.communityImpactRecord.upsert({
      where: {
        tenantId_contributorUserId: { tenantId, contributorUserId: userId },
      },
      create: {
        tenantId,
        contributorUserId: userId,
        acceptedObservations: 1,
        communityContributionCount: 1,
      },
      update: {
        acceptedObservations: { increment: 1 },
        communityContributionCount: { increment: 1 },
      },
    });
    const count = await tx.rewardRecord.count({
      where: {
        tenantId,
        contributorUserId: userId,
        lifecycle: { in: ["ISSUED", "ADJUSTED"] },
      },
    });
    const badgeCode =
      count === 1
        ? "FIRST_CONTRIBUTION"
        : count >= 10
          ? "CONSISTENT_CONTRIBUTOR"
          : null;
    if (badgeCode) {
      const b = await tx.contributorBadge.findUnique({
        where: { code: badgeCode },
      });
      if (b)
        await tx.contributorBadgeAward.upsert({
          where: {
            badgeId_contributorUserId: {
              badgeId: b.id,
              contributorUserId: userId,
            },
          },
          create: {
            badgeId: b.id,
            tenantId,
            contributorUserId: userId,
            sourceType: "REWARD",
            sourceId: (
              await tx.rewardRecord.findFirst({
                where: { tenantId, contributorUserId: userId },
                orderBy: { createdAt: "desc" },
              })
            ).id,
          },
          update: {},
        });
    }
  }
}
