import { Prisma, ObservationMode, type PrismaClient } from "@prisma/client";
import {
  candidateSchema,
  episodeSchema,
  hash,
  questionSchema,
} from "../domain";
export class LearningError extends Error {
  constructor(
    message: string,
    public status = 400,
    public code = "LEARNING_ERROR",
  ) {
    super(message);
  }
}
type Ctx = {
  tenantId: string;
  actorUserId: string;
  correlationId?: string;
  causationId?: string;
};
const completeStatuses = [
  "COMPLETED_WITH_KNOWLEDGE_OUTCOME",
  "COMPLETED_WITH_NO_UPDATE",
  "FAILED_TECHNICALLY",
  "CANCELLED",
];
export class LearningService {
  constructor(private prisma: PrismaClient) {}
  async createQuestion(raw: unknown, ctx: Ctx) {
    const x = questionSchema.parse(raw);
    const method = await this.prisma.learningMethodVersion.findFirst({
      where: { id: x.learningMethodVersionId, active: true },
    });
    if (!method)
      throw new LearningError(
        "Learning method unavailable",
        422,
        "METHOD_UNAVAILABLE",
      );
    return this.prisma.$transaction(async (tx) => {
      const q = await tx.learningQuestion.create({
        data: {
          tenantId: ctx.tenantId,
          ...x,
          observationMode: x.observationMode as ObservationMode | undefined,
          context: x.context as Prisma.InputJsonValue,
          createdBy: ctx.actorUserId,
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "LearningQuestionCreated",
          eventVersion: 1,
          subject: `learning-question:${q.id}`,
          payload: { questionId: q.id },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
        },
      });
      return q;
    });
  }
  async listQuestions(tenantId: string) {
    return this.prisma.learningQuestion.findMany({
      where: { tenantId },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  }
  async getQuestion(id: string, tenantId: string) {
    return this.prisma.learningQuestion.findFirst({
      where: { id, tenantId },
      include: { episodes: true },
    });
  }
  async createCandidate(raw: unknown, ctx: Ctx) {
    const x = candidateSchema.parse(raw);
    if (x.validationRecordId) {
      const vr = await this.prisma.validationRecord.findFirst({
        where: {
          id: x.validationRecordId,
          comparison: { tenantId: ctx.tenantId },
        },
      });
      if (!vr) throw new LearningError("Validation Record not found", 404);
    }
    return this.prisma.$transaction(async (tx) => {
      const row = await tx.candidateOperationalExperience.create({
        data: {
          tenantId: ctx.tenantId,
          validationRecordId: x.validationRecordId,
          sourceType: x.sourceType,
          sourceId: x.sourceId,
          payload: x.payload as Prisma.InputJsonValue,
          lineage: x.lineage as Prisma.InputJsonValue,
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "LearningCandidateProposed",
          eventVersion: 1,
          subject: `learning-candidate:${row.id}`,
          payload: { candidateExperienceId: row.id },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
        },
      });
      return row;
    });
  }
  async listCandidates(tenantId: string) {
    return this.prisma.candidateOperationalExperience.findMany({
      where: { tenantId },
      orderBy: { proposedAt: "desc" },
      take: 200,
    });
  }
  async getCandidate(id: string, tenantId: string) {
    return this.prisma.candidateOperationalExperience.findFirst({
      where: { id, tenantId },
      include: {
        validationRecord: {
          include: {
            comparison: {
              include: {
                comparability: true,
                independence: true,
                blindness: true,
                assignment: true,
              },
            },
          },
        },
      },
    });
  }
  async createEpisode(raw: unknown, ctx: Ctx) {
    const x = episodeSchema.parse(raw);
    const q = await this.prisma.learningQuestion.findFirst({
      where: { id: x.questionId, tenantId: ctx.tenantId },
    });
    if (!q) throw new LearningError("Learning Question not found", 404);
    const lockKey = `${ctx.tenantId}:${q.id}:${Date.now()}`;
    return this.prisma.$transaction(async (tx) => {
      const ep = await tx.learningEpisode.create({
        data: {
          tenantId: ctx.tenantId,
          questionId: q.id,
          status: "PENDING",
          configurationBundleId: q.configurationBundleId,
          methodVersionId: q.learningMethodVersionId,
          createdBy: ctx.actorUserId,
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
          lockKey,
        },
      });
      await tx.learningExecutionStep.create({
        data: {
          episodeId: ep.id,
          sequence: 1,
          stepCode: "EPISODE_CREATED",
          status: "COMPLETED",
          completedAt: new Date(),
        },
      });
      if (x.candidateExperienceIds?.length)
        for (const id of x.candidateExperienceIds)
          await tx.learningExperienceMembership.create({
            data: {
              episodeId: ep.id,
              candidateExperienceId: id,
              membershipStatus: "PENDING_ELIGIBILITY",
              reason: "EXPLICIT_EPISODE_INPUT",
              limitations: [],
              frozenAt: new Date(),
            },
          });
      await tx.outboxEvent.create({
        data: {
          eventType: "LearningEpisodeCreated",
          eventVersion: 1,
          subject: `learning-episode:${ep.id}`,
          payload: { episodeId: ep.id, questionId: q.id },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
        },
      });
      return ep;
    });
  }
  async listEpisodes(tenantId: string) {
    return this.prisma.learningEpisode.findMany({
      where: { tenantId },
      include: { question: true, outcome: true, noUpdate: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  }
  async getEpisode(id: string, tenantId: string) {
    return this.prisma.learningEpisode.findFirst({
      where: { id, tenantId },
      include: {
        question: true,
        memberships: true,
        analyses: true,
        outcome: true,
        noUpdate: true,
        failures: true,
        steps: true,
        approvals: true,
      },
    });
  }
  async assessEligibility(id: string, ctx: Ctx) {
    const ep = await this.getMutable(id, ctx.tenantId);
    const candidates =
      await this.prisma.candidateOperationalExperience.findMany({
        where: {
          tenantId: ctx.tenantId,
          OR: ep.memberships.length
            ? ep.memberships.map((m: any) => ({ id: m.candidateExperienceId }))
            : [{}],
        },
        include: {
          validationRecord: {
            include: {
              comparison: {
                include: {
                  assignment: {
                    include: {
                      referenceEvidence: {
                        include: { qualificationRecord: true },
                      },
                    },
                  },
                  comparability: true,
                  independence: true,
                  blindness: true,
                },
              },
            },
          },
        },
      });
    return this.prisma.$transaction(async (tx) => {
      await tx.learningEpisode.update({
        where: { id },
        data: {
          status: "ASSESSING_ELIGIBILITY",
          startedAt: ep.startedAt ?? new Date(),
        },
      });
      let eligible = 0;
      for (const c of candidates) {
        const v: any = c.validationRecord;
        const criteria: {
          code: string;
          passed: boolean;
          actual: any;
          expected: any;
          reason: string;
          limitation?: boolean;
        }[] = [];
        const qualified =
          !!v &&
          ["QUALIFIED", "QUALIFIED_WITH_LIMITATIONS"].includes(
            v.comparison.assignment.referenceEvidence.qualificationRecord
              .outcome,
          );
        criteria.push({
          code: "QUALIFIED_VALIDATION_REFERENCE",
          passed: qualified,
          actual: qualified,
          expected: true,
          reason: qualified
            ? "QUALIFIED_REFERENCE"
            : "UNQUALIFIED_OR_MISSING_REFERENCE",
        });
        const comparable = v?.comparison?.comparability?.outcome;
        criteria.push({
          code: "COMPARABILITY",
          passed: ["COMPARABLE", "PARTIALLY_COMPARABLE"].includes(comparable),
          actual: comparable ?? null,
          expected: "COMPARABLE_OR_PARTIAL",
          reason: comparable ?? "MISSING",
        });
        const independence =
          v?.comparison?.independence?.classification ?? "UNKNOWN";
        const independent = !String(independence).includes("DEPENDENT");
        criteria.push({
          code: "INDEPENDENCE",
          passed: independent,
          actual: independence,
          expected: "ADEQUATE",
          reason: independent ? "ADEQUATE" : "DEPENDENCY_LIMITATION",
          limitation: !independent,
        });
        const blindness =
          v?.comparison?.blindness?.blindness ?? "NOT_APPLICABLE";
        criteria.push({
          code: "BLINDNESS",
          passed: true,
          actual: blindness,
          expected: ep.question.requiredBlindness ?? "LIMITATION_ALLOWED",
          reason: blindness === "BLIND" ? "BLIND" : "NON_BLIND_LIMITATION",
          limitation: blindness !== "BLIND",
        });
        const payload: any = c.payload ?? {};
        const circular =
          (payload.estimateId &&
            payload.referenceEstimateId &&
            payload.estimateId === payload.referenceEstimateId) ||
          (payload.modelOutputId &&
            payload.referenceModelOutputId &&
            payload.modelOutputId === payload.referenceModelOutputId);
        criteria.push({
          code: "ANTI_CIRCULARITY",
          passed: !circular,
          actual: { circular },
          expected: { circular: false },
          reason: circular ? "CIRCULAR_REFERENCE" : "NO_DIRECT_CIRCULARITY",
        });
        const pass = criteria.every((k) => k.passed);
        const limited = pass && criteria.some((k) => k.limitation);
        const outcome = pass
          ? limited
            ? "ELIGIBLE_WITH_LIMITATIONS"
            : "ELIGIBLE"
          : "NOT_ELIGIBLE";
        const assessment = await tx.learningEligibilityAssessment.upsert({
          where: {
            candidateExperienceId_questionId: {
              candidateExperienceId: c.id,
              questionId: ep.questionId,
            },
          },
          update: {
            outcome,
            reasons: criteria.filter((k) => !k.passed).map((k) => k.reason),
            limitations: criteria
              .filter((k) => k.limitation)
              .map((k) => k.reason),
            circularityGraph: { candidateId: c.id, circular },
            integrityHash: hash({ c: c.id, outcome, criteria }),
          },
          create: {
            tenantId: ctx.tenantId,
            candidateExperienceId: c.id,
            questionId: ep.questionId,
            outcome,
            reasons: criteria.filter((k) => !k.passed).map((k) => k.reason),
            limitations: criteria
              .filter((k) => k.limitation)
              .map((k) => k.reason),
            circularityGraph: { candidateId: c.id, circular },
            integrityHash: hash({ c: c.id, outcome, criteria }),
            criteria: {
              create: criteria.map((k) => ({
                criterionCode: k.code,
                passed: k.passed,
                actual: k.actual ?? Prisma.JsonNull,
                expected: k.expected ?? Prisma.JsonNull,
                reason: k.reason,
                limitation: !!k.limitation,
              })),
            },
          },
        });
        let ee = null;
        if (pass) {
          eligible++;
          ee = await tx.eligibleOperationalExperience.upsert({
            where: { assessmentId: assessment.id },
            update: {},
            create: {
              assessmentId: assessment.id,
              tenantId: ctx.tenantId,
              candidateExperienceId: c.id,
              authoritativeReferences: {
                validationRecordId: c.validationRecordId,
                sourceType: c.sourceType,
                sourceId: c.sourceId,
              },
              scope: {
                facilityId: ep.question.facilityId,
                zoneId: ep.question.zoneId,
              },
              limitations: criteria
                .filter((k) => k.limitation)
                .map((k) => k.reason),
              integrityHash: hash({
                assessmentId: assessment.id,
                candidateId: c.id,
              }),
            },
          });
        }
        await tx.learningExperienceMembership.upsert({
          where: {
            episodeId_candidateExperienceId: {
              episodeId: id,
              candidateExperienceId: c.id,
            },
          },
          update: {
            eligibleExperienceId: ee?.id,
            membershipStatus: pass ? "ELIGIBLE" : "REJECTED",
            reason: pass ? outcome : "ELIGIBILITY_CRITERIA_FAILED",
            limitations: criteria
              .filter((k) => k.limitation)
              .map((k) => k.reason),
            frozenAt: new Date(),
          },
          create: {
            episodeId: id,
            candidateExperienceId: c.id,
            eligibleExperienceId: ee?.id,
            membershipStatus: pass ? "ELIGIBLE" : "REJECTED",
            reason: pass ? outcome : "ELIGIBILITY_CRITERIA_FAILED",
            limitations: criteria
              .filter((k) => k.limitation)
              .map((k) => k.reason),
            frozenAt: new Date(),
          },
        });
      }
      await tx.learningExecutionStep.create({
        data: {
          episodeId: id,
          sequence: 2,
          stepCode: "ELIGIBILITY_ASSESSED",
          status: "COMPLETED",
          outputReference: {
            eligibleCount: eligible,
            total: candidates.length,
          },
          completedAt: new Date(),
        },
      });
      await tx.learningEpisode.update({
        where: { id },
        data: { status: "ANALYSING" },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "LearningEligibilityAssessed",
          eventVersion: 1,
          subject: `learning-episode:${id}`,
          payload: {
            episodeId: id,
            eligibleCount: eligible,
            total: candidates.length,
          },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
          causationId: id,
        },
      });
      return {
        episodeId: id,
        eligibleCount: eligible,
        total: candidates.length,
      };
    });
  }
  async analyse(id: string, ctx: Ctx) {
    const ep = await this.getMutable(id, ctx.tenantId);
    const members = await this.prisma.learningExperienceMembership.findMany({
      where: { episodeId: id, membershipStatus: "ELIGIBLE" },
    });
    const sample = members.length;
    const statistics = {
      effectiveSample: sample,
      diversity: new Set(members.map((m: any) => m.candidateExperienceId)).size,
      questionType: ep.question.questionType,
    };
    const findings = {
      materialPattern: sample >= ep.question.minimumEffectiveSample,
      referenceMethod: "amef-learning-deterministic-v1",
    };
    return this.prisma.$transaction(async (tx) => {
      const a = await tx.learningAnalysis.create({
        data: {
          episodeId: id,
          analysisType: ep.question.questionType,
          methodVersion: "amef-learning-deterministic-v1",
          inputSnapshot: { membershipIds: members.map((m: any) => m.id) },
          statistics,
          findings,
          uncertainty: sample ? 1 / Math.sqrt(sample) : 1,
          limitations:
            sample < ep.question.minimumEffectiveSample
              ? ["INSUFFICIENT_EFFECTIVE_SAMPLE"]
              : [],
          integrityHash: hash({ statistics, findings }),
        },
      });
      await tx.learningExecutionStep.create({
        data: {
          episodeId: id,
          sequence: 3,
          stepCode: "ANALYSIS_COMPLETED",
          status: "COMPLETED",
          outputReference: { analysisId: a.id },
          completedAt: new Date(),
        },
      });
      await tx.learningEpisode.update({
        where: { id },
        data: { status: "AWAITING_APPROVAL" },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "LearningAnalysisCompleted",
          eventVersion: 1,
          subject: `learning-episode:${id}`,
          payload: { episodeId: id, analysisId: a.id },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
          causationId: id,
        },
      });
      return a;
    });
  }
  async complete(id: string, ctx: Ctx) {
    const ep = await this.getMutable(id, ctx.tenantId);
    const existing = await this.getEpisode(id, ctx.tenantId);
    if (existing?.outcome || existing?.noUpdate)
      return existing.outcome ?? existing.noUpdate;
    const analysis = await this.prisma.learningAnalysis.findFirst({
      where: { episodeId: id },
      orderBy: { completedAt: "desc" },
    });
    if (!analysis)
      throw new LearningError(
        "Learning analysis required",
        409,
        "ANALYSIS_REQUIRED",
      );
    const stats: any = analysis.statistics;
    const sufficient =
      Number(stats.effectiveSample) >= ep.question.minimumEffectiveSample;
    return this.prisma.$transaction(async (tx) => {
      if (!sufficient) {
        const reasons = ["INSUFFICIENT_EFFECTIVE_SAMPLE"];
        const no = await tx.learningNoUpdateRecord.create({
          data: {
            episodeId: id,
            reasons,
            rationale: "Minimum effective sample was not met",
            integrityHash: hash({ id, reasons }),
          },
        });
        await tx.learningEpisode.update({
          where: { id },
          data: { status: "COMPLETED_WITH_NO_UPDATE", completedAt: new Date() },
        });
        await tx.outboxEvent.create({
          data: {
            eventType: "LearningCompletedWithNoUpdate",
            eventVersion: 1,
            subject: `learning-episode:${id}`,
            payload: { episodeId: id, noUpdateId: no.id, reasons },
            occurredAt: new Date(),
            correlationId: ctx.correlationId,
            causationId: id,
          },
        });
        return no;
      }
      const proposal = {
        targetKnowledgeCategory: ep.question.knowledgeCategoryTarget,
        subject: ep.question.subject,
        proposedStatement: `Observed ${ep.question.questionType.toLowerCase().replaceAll("_", " ")} pattern from ${stats.effectiveSample} eligible experiences.`,
        structuredValue: {
          statistics: analysis.statistics,
          findings: analysis.findings,
        },
        scope: {
          facilityId: ep.question.facilityId,
          zoneId: ep.question.zoneId,
        },
        applicability: { purpose: ep.question.purpose },
      };
      const o = await tx.learningOutcome.create({
        data: {
          episodeId: id,
          outcomeType: "CREATE",
          ...proposal,
          uncertainty: analysis.uncertainty,
          strength: Math.min(
            1,
            Number(stats.effectiveSample) /
              Math.max(ep.question.minimumEffectiveSample, 1),
          ),
          rationale:
            "Deterministic reference method found sufficient eligible experience",
          integrityHash: hash(proposal),
        },
      });
      await tx.learningEpisode.update({
        where: { id },
        data: {
          status: "COMPLETED_WITH_KNOWLEDGE_OUTCOME",
          completedAt: new Date(),
        },
      });
      await tx.learningApprovalRequest.create({
        data: { episodeId: id, requestedBy: ctx.actorUserId },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "LearningKnowledgeOutcomeProposed",
          eventVersion: 1,
          subject: `learning-episode:${id}`,
          payload: { episodeId: id, learningOutcomeId: o.id },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
          causationId: id,
        },
      });
      return o;
    });
  }
  async eligibility(id: string, tenantId: string) {
    return this.prisma.learningEligibilityAssessment.findMany({
      where: {
        tenantId,
        questionId: (await this.requireEpisode(id, tenantId)).questionId,
      },
      include: { criteria: true, eligibleExperience: true },
      orderBy: { assessedAt: "desc" },
    });
  }
  async experience(id: string, tenantId: string) {
    await this.requireEpisode(id, tenantId);
    return this.prisma.learningExperienceMembership.findMany({
      where: { episodeId: id },
      include: { eligibleExperience: true },
    });
  }
  async outcome(id: string, tenantId: string) {
    const ep = await this.requireEpisode(id, tenantId);
    return (
      (await this.prisma.learningOutcome.findUnique({
        where: { episodeId: ep.id },
      })) ??
      this.prisma.learningNoUpdateRecord.findUnique({
        where: { episodeId: ep.id },
      })
    );
  }
  async runPending(systemActorId: string) {
    const rows = await this.prisma.learningEpisode.findMany({
      where: {
        status: {
          in: [
            "PENDING",
            "ASSESSING_ELIGIBILITY",
            "ANALYSING",
            "AWAITING_APPROVAL",
          ],
        },
      },
      take: 10,
      orderBy: { createdAt: "asc" },
    });
    const results = [];
    for (const ep of rows) {
      try {
        const locked = await this.prisma.$queryRawUnsafe<any[]>(
          `SELECT pg_try_advisory_lock(hashtext($1)) AS locked`,
          ep.lockKey,
        );
        if (!locked?.[0]?.locked) continue;
        try {
          const ctx = {
            tenantId: ep.tenantId,
            actorUserId: systemActorId,
            causationId: ep.id,
          };
          if (ep.status === "PENDING" || ep.status === "ASSESSING_ELIGIBILITY")
            await this.assessEligibility(ep.id, ctx);
          if (
            ["PENDING", "ASSESSING_ELIGIBILITY", "ANALYSING"].includes(
              ep.status,
            )
          )
            await this.analyse(ep.id, ctx);
          const current = await this.prisma.learningEpisode.findUnique({
            where: { id: ep.id },
          });
          if (current?.status === "AWAITING_APPROVAL")
            await this.complete(ep.id, ctx);
          results.push({ episodeId: ep.id, status: "PROCESSED" });
        } finally {
          await this.prisma.$queryRawUnsafe(
            `SELECT pg_advisory_unlock(hashtext($1))`,
            ep.lockKey,
          );
        }
      } catch (error) {
        await this.prisma.learningTechnicalFailure
          .create({
            data: {
              episodeId: ep.id,
              code: "WORKER_EXECUTION_FAILED",
              message: error instanceof Error ? error.message : "Unknown error",
              details: { worker: "existing-operational-worker" },
              retryable: true,
            },
          })
          .catch(() => undefined);
        results.push({ episodeId: ep.id, status: "FAILED" });
      }
    }
    return results;
  }
  private async requireEpisode(id: string, tenantId: string) {
    const ep = await this.prisma.learningEpisode.findFirst({
      where: { id, tenantId },
      include: { question: true, memberships: true },
    });
    if (!ep) throw new LearningError("Learning Episode not found", 404);
    return ep;
  }
  private async getMutable(id: string, tenantId: string) {
    const ep = await this.requireEpisode(id, tenantId);
    if (completeStatuses.includes(ep.status))
      throw new LearningError(
        "Completed Learning Episode is immutable",
        409,
        "EPISODE_IMMUTABLE",
      );
    return ep;
  }
}
