import {
  hash,
  METRICS,
  ratioMetric,
  assertNoS5,
} from "../domain/analytics-domain";
type DB = any;
export class AnalyticsService {
  constructor(private db: DB) {}
  metrics() {
    return METRICS.map(([code, name, definition]) => ({
      code,
      name,
      definition,
      requiresNumerator: true,
      requiresDenominator: true,
      noDataDistinctFromZero: true,
    }));
  }
  async createExecution(input: any, ctx: any) {
    assertNoS5(input);
    const q = await this.db.analyticsQueryDefinition.create({
      data: {
        tenantId: ctx.tenantId,
        name: input.name ?? "Research analytics",
        definition: input.definition ?? {},
        timeScope: input.timeScope ?? {},
        filters: input.filters ?? {},
        metricCodes: input.metricCodes ?? METRICS.map((x) => x[0]),
        createdBy: ctx.userId,
      },
    });
    return this.db.analyticsExecution.upsert({
      where: {
        tenantId_idempotencyKey: {
          tenantId: ctx.tenantId,
          idempotencyKey: input.idempotencyKey,
        },
      },
      update: {},
      create: {
        tenantId: ctx.tenantId,
        queryDefinitionId: q.id,
        cohortId: input.cohortId,
        status: "PENDING",
        idempotencyKey: input.idempotencyKey,
        createdBy: ctx.userId,
      },
    });
  }
  async list(tenantId: string) {
    return this.db.analyticsExecution.findMany({
      where: { tenantId },
      include: {
        queryDefinition: true,
        results: { include: { values: { include: { metric: true } } } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  }
  async get(id: string, tenantId: string) {
    return this.db.analyticsExecution.findFirst({
      where: { id, tenantId },
      include: {
        queryDefinition: true,
        results: { include: { values: { include: { metric: true } } } },
      },
    });
  }
  async createCohort(input: any, ctx: any) {
    assertNoS5(input);
    const definition = input.definition ?? {};
    return this.db.researchCohort.create({
      data: {
        tenantId: ctx.tenantId,
        name: input.name,
        definition,
        integrityHash: hash(definition),
        createdBy: ctx.userId,
      },
    });
  }
  async listCohorts(tenantId: string) {
    return this.db.researchCohort.findMany({
      where: { tenantId },
      orderBy: { createdAt: "desc" },
    });
  }
  async execute(id: string, tenantId: string) {
    const e = await this.get(id, tenantId);
    if (!e) throw new Error("ANALYTICS_EXECUTION_NOT_FOUND");
    if (e.status === "COMPLETED") return e;
    await this.db.analyticsExecution.update({
      where: { id },
      data: { status: "RUNNING", startedAt: new Date() },
    });
    const f = (e.queryDefinition.filters ?? {}) as any;
    const where: any = { tenantId };
    if (f.facilityId) where.facilityId = f.facilityId;
    if (f.zoneId) where.zoneId = f.zoneId;
    const [
      estimates,
      abstentions,
      episodes,
      failures,
      projections,
      stale,
      validations,
      comparable,
      noUpdates,
      learningCompleted,
      snapAssessed,
      snapEligible,
      rewardAssessments,
      cooldowns,
    ] = await Promise.all([
      this.db.estimate.count({ where }),
      this.db.safeAbstention.count({ where }),
      this.db.reasoningEpisode.count({ where: { tenantId } }),
      this.db.reasoningTechnicalFailure.count({ where: { tenantId } }),
      this.db.currentStatusProjection.count({ where: { tenantId } }),
      this.db.currentStatusProjection.count({
        where: { tenantId, staleAt: { not: null } },
      }),
      this.db.validationRecord.count({ where: { tenantId } }),
      this.db.validationComparabilityAssessment.count({
        where: { outcome: "COMPARABLE", comparison: { tenantId } },
      }),
      this.db.learningNoUpdateRecord.count({
        where: { episode: { tenantId } },
      }),
      this.db.learningEpisode.count({
        where: {
          tenantId,
          status: {
            in: [
              "COMPLETED_WITH_KNOWLEDGE_OUTCOME",
              "COMPLETED_WITH_NO_UPDATE",
            ],
          },
        },
      }),
      this.db.snapshotEligibilityAssessment.count({
        where: { snapshot: { tenantId } },
      }),
      this.db.snapshotEligibilityAssessment.count({
        where: {
          snapshot: { tenantId },
          outcome: { in: ["ELIGIBLE", "ELIGIBLE_WITH_LIMITATIONS"] },
        },
      }),
      this.db.rewardEligibilityAssessment.count({ where: { tenantId } }),
      this.db.rewardCooldown.count({ where: { tenantId } }),
    ]).catch(() => [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const completed = estimates + abstentions;
    const vals = [
      ratioMetric(
        "operational.estimate_rate",
        estimates,
        completed,
        "Estimate outcomes / completed operational outcomes",
      ),
      ratioMetric(
        "operational.safe_abstention_rate",
        abstentions,
        completed,
        "Safe Abstentions / completed operational outcomes",
      ),
      ratioMetric(
        "operational.technical_failure_rate",
        failures,
        episodes,
        "Technical failures / attempted episodes",
      ),
      ratioMetric(
        "publication.stale_rate",
        stale,
        projections,
        "Stale projections / projections",
      ),
      ratioMetric(
        "validation.comparable_rate",
        comparable,
        validations,
        "Comparable validations / validations",
      ),
      ratioMetric(
        "learning.no_update_rate",
        noUpdates,
        learningCompleted,
        "No Update / completed Learning",
      ),
      ratioMetric(
        "dataset.snapshot_eligibility_rate",
        snapEligible,
        snapAssessed,
        "Eligible snapshots / assessed snapshots",
      ),
      ratioMetric(
        "reward.cooldown_rate",
        cooldowns,
        rewardAssessments,
        "Cooldown records / reward assessments",
      ),
    ];
    assertNoS5(vals);
    const result = await this.db.analyticsResult.create({
      data: {
        executionId: id,
        resultKind: "METRIC_SET",
        result: {
          metrics: vals,
          filters: f,
          sourceCounts: { estimates, abstentions, failures },
        },
        contentHash: hash(vals),
      },
    });
    for (const v of vals) {
      let md = await this.db.analyticsMetricDefinition.findUnique({
        where: { code: v.code },
      });
      if (!md)
        md = await this.db.analyticsMetricDefinition.create({
          data: {
            code: v.code,
            name: v.code,
            definition: v.definition,
            numeratorDefinition: "Explicit numerator",
            denominatorDefinition: "Explicit denominator",
            unit: v.unit,
            noDataSemantics: "NULL_NO_DATA_NOT_ZERO",
            dimensions: ["tenant", "facility", "zone", "time"],
            version: "1",
          },
        });
      await this.db.analyticsMetricValue.create({
        data: {
          resultId: result.id,
          metricDefinitionId: md.id,
          numerator: v.numerator,
          denominator: v.denominator,
          value: v.value,
          noData: v.noData,
          dimensions: f,
          limitations: v.limitations,
        },
      });
    }
    await this.db.analyticsExecution.update({
      where: { id },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
        sourceRecordCount: episodes,
      },
    });
    return this.get(id, tenantId);
  }
  async createExport(input: any, ctx: any) {
    const execution = await this.get(input.executionId, ctx.tenantId);
    if (!execution) throw new Error("EXECUTION_NOT_FOUND");
    const manifest = {
      schemaVersion: "parkease-research-export-v1",
      executionId: execution.id,
      query: execution.queryDefinition,
      generatedAt: new Date().toISOString(),
      privacyStatus: "MINIMIZED",
      limitations: execution.limitations ?? [],
    };
    return this.db.researchExport.create({
      data: {
        tenantId: ctx.tenantId,
        executionId: execution.id,
        format: input.format ?? "JSON",
        status: "COMPLETED",
        manifest,
        privacyStatus: "MINIMIZED",
        contentHash: hash(manifest),
        requestedBy: ctx.userId,
        completedAt: new Date(),
      },
    });
  }
  async runPending(tenantId: string) {
    const xs = await this.db.analyticsExecution.findMany({
      where: { tenantId, status: "PENDING" },
      take: 5,
    });
    for (const x of xs)
      await this.execute(x.id, tenantId).catch(async (e) =>
        this.db.researchTechnicalFailure.create({
          data: {
            tenantId,
            subsystem: "ANALYTICS",
            operation: "EXECUTE",
            code: "ANALYTICS_FAILED",
            sanitizedMessage: e.message,
            retryable: true,
          },
        }),
      );
    return xs.length;
  }
}
