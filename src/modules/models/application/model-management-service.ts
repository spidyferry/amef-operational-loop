import { createHash } from "node:crypto";
import { z } from "zod";
import { prisma } from "@/server/db";

const S = z.enum(["S1", "S2", "S3", "S4"]);
export const outputContractSchema = z
  .object({
    artifactId: z.string().uuid(),
    cameraId: z.string().uuid(),
    modelVersionId: z.string().uuid(),
    inferenceTime: z.string().datetime(),
    representedTime: z.string().datetime(),
    vehicleCounts: z.record(z.number().nonnegative()),
    occupiedEquivalent: z.number().nonnegative(),
    coverage: z.number().min(0).max(1).optional(),
    candidateState: S.optional(),
    producerConfidence: z.number().min(0).max(1),
    uncertainty: z.number().min(0).max(1).optional(),
    obstruction: z.boolean().optional(),
    diagnostics: z.record(z.unknown()).optional(),
    schemaVersion: z.string(),
  })
  .strict();
const immutableHash = (v: unknown) =>
  createHash("sha256").update(JSON.stringify(v)).digest("hex");
const db = prisma as any;
export class ModelManagementService {
  listFamilies(tenantId: string) {
    return db.modelFamily.findMany({
      where: { tenantId },
      orderBy: { name: "asc" },
    });
  }
  async createFamily(input: any, ctx: any) {
    const x = z
      .object({
        code: z.string().min(1),
        name: z.string().min(1),
        purpose: z.string(),
        supportedInputType: z.string(),
        supportedOutputType: z.string(),
        supportedVehicleClasses: z.array(z.string()).default([]),
        owner: z.string().optional(),
        documentation: z.record(z.unknown()).optional(),
        securityClassification: z.string().default("RESTRICTED"),
      })
      .parse(input);
    const r = await db.modelFamily.create({
      data: { tenantId: ctx.tenantId, ...x },
    });
    await this.event("ModelFamilyCreated", `model-family:${r.id}`, {
      id: r.id,
    });
    return r;
  }
  family(id: string, tenantId: string) {
    return db.modelFamily.findFirst({
      where: { id, tenantId },
      include: { versions: true },
    });
  }
  async createRun(input: any, ctx: any) {
    const x = z
      .object({
        familyId: z.string().uuid(),
        datasetId: z.string().uuid(),
        datasetVersionId: z.string().uuid(),
        trainingSplit: z.record(z.unknown()),
        validationSplit: z.record(z.unknown()),
        testSplit: z.record(z.unknown()),
        sourceCodeRevision: z.string(),
        trainingConfiguration: z.record(z.unknown()),
        randomSeed: z.number().int(),
        framework: z.string(),
        frameworkVersion: z.string(),
        reproducibilityMetadata: z.record(z.unknown()),
      })
      .parse(input);
    const dv = await db.datasetVersion.findFirst({
      where: {
        id: x.datasetVersionId,
        datasetId: x.datasetId,
        dataset: { tenantId: ctx.tenantId },
      },
    });
    if (!dv) throw new Error("Dataset Version lineage required");
    const r = await db.modelDevelopmentRun.create({
      data: {
        tenantId: ctx.tenantId,
        ...x,
        status: "CREATED",
        createdBy: ctx.userId,
      },
    });
    await this.event("ModelDevelopmentRunStarted", `model-run:${r.id}`, {
      id: r.id,
    });
    return r;
  }
  listRuns(tenantId: string) {
    return db.modelDevelopmentRun.findMany({
      where: { tenantId },
      orderBy: { createdAt: "desc" },
    });
  }
  run(id: string, tenantId: string) {
    return db.modelDevelopmentRun.findFirst({ where: { id, tenantId } });
  }
  async createVersion(input: any, ctx: any) {
    const x = z
      .object({
        familyId: z.string().uuid(),
        version: z.string(),
        developmentRunId: z.string().uuid().optional(),
        datasetId: z.string().uuid(),
        datasetVersionId: z.string().uuid(),
        datasetManifestHash: z.string().min(16),
        labelOriginDistribution: z.record(z.number()),
        qualityClassDistribution: z.record(z.number()),
        splitPolicy: z.record(z.unknown()),
        privacyTransformation: z.record(z.unknown()),
        datasetExclusions: z.array(z.string()).default([]),
        datasetLimitations: z.array(z.string()).default([]),
        sourceCodeRevision: z.string(),
        framework: z.string(),
        frameworkVersion: z.string(),
        integrityHash: z.string().min(16),
      })
      .parse(input);
    const dv = await db.datasetVersion.findFirst({
      where: {
        id: x.datasetVersionId,
        datasetId: x.datasetId,
        dataset: { tenantId: ctx.tenantId },
      },
      select: { contentHash: true },
    });
    if (!dv || !dv.contentHash || dv.contentHash !== x.datasetManifestHash)
      throw new Error("Complete Dataset lineage and manifest hash required");
    const payload = { ...x, lifecycle: "CANDIDATE" };
    const r = await db.modelVersion.create({
      data: { ...payload, immutablePayloadHash: immutableHash(payload) },
    });
    await this.event("ModelVersionRegistered", `model-version:${r.id}`, {
      id: r.id,
    });
    return r;
  }
  listVersions(tenantId: string) {
    return db.modelVersion.findMany({
      where: { family: { tenantId } },
      include: { family: true },
      orderBy: { createdAt: "desc" },
    });
  }
  version(id: string, tenantId: string) {
    return db.modelVersion.findFirst({
      where: { id, family: { tenantId } },
      include: {
        family: true,
        outputContracts: true,
        approvals: true,
        deployments: true,
      },
    });
  }
  async submitEvaluation(id: string, input: any, ctx: any) {
    const v = await this.requireVersion(id, ctx.tenantId);
    const x = z
      .object({
        datasetVersionId: z.string().uuid(),
        sampleSubset: z.record(z.unknown()),
        labelOrigins: z.array(z.string()),
        independenceLimitations: z.array(z.string()).default([]),
        method: z.string(),
        metrics: z.array(
          z.object({
            name: z.string(),
            value: z.number(),
            unit: z.string().optional(),
            confidenceInterval: z.record(z.unknown()).optional(),
            limitations: z.array(z.string()).default([]),
          }),
        ),
      })
      .parse(input);
    const run = await db.$transaction(async (tx: any) => {
      const e = await tx.modelEvaluationRun.create({
        data: {
          tenantId: ctx.tenantId,
          modelVersionId: id,
          datasetVersionId: x.datasetVersionId,
          sampleSubset: x.sampleSubset,
          labelOrigins: x.labelOrigins,
          independenceLimitations: x.independenceLimitations,
          method: x.method,
          status: "COMPLETED",
          startedAt: new Date(),
          completedAt: new Date(),
          createdBy: ctx.userId,
        },
      });
      for (const m of x.metrics)
        await tx.modelEvaluationMetric.create({
          data: {
            evaluationRunId: e.id,
            metricName: m.name,
            metricValue: m.value,
            unit: m.unit,
            confidenceInterval: m.confidenceInterval,
            limitations: m.limitations,
          },
        });
      await tx.modelVersion.update({
        where: { id },
        data: { lifecycle: "UNDER_EVALUATION" },
      });
      return e;
    });
    await this.event("ModelVersionEvaluationCompleted", `model-version:${id}`, {
      evaluationRunId: run.id,
    });
    return run;
  }
  async approve(
    id: string,
    purpose: "SIMULATION" | "SHADOW" | "OPERATIONAL",
    ctx: any,
  ) {
    const v = await this.requireVersion(id, ctx.tenantId);
    if (!v.datasetVersionId || !v.datasetManifestHash)
      throw new Error("Dataset lineage blocks approval");
    const contract = await db.modelOutputContract.findFirst({
      where: { modelVersionId: id },
    });
    if (!contract) throw new Error("Valid output contract required");
    const lifecycle =
      purpose === "SIMULATION"
        ? "APPROVED_FOR_SIMULATION"
        : purpose === "SHADOW"
          ? "APPROVED_FOR_SHADOW"
          : "APPROVED_FOR_OPERATIONAL_USE";
    const r = await db.$transaction(async (tx: any) => {
      await tx.modelApproval.create({
        data: {
          modelVersionId: id,
          approvedBy: ctx.userId,
          decision: `APPROVED_FOR_${purpose}`,
        },
      });
      return tx.modelVersion.update({
        where: { id },
        data: { lifecycle, approvedAt: new Date() },
      });
    });
    await this.event(
      `ModelVersionApprovedFor${purpose === "OPERATIONAL" ? "OperationalUse" : purpose[0] + purpose.slice(1).toLowerCase()}`,
      `model-version:${id}`,
      { id },
    );
    return r;
  }
  async setLifecycle(id: string, lifecycle: "REJECTED" | "RETIRED", ctx: any) {
    await this.requireVersion(id, ctx.tenantId);
    return db.modelVersion.update({ where: { id }, data: { lifecycle } });
  }
  async createDeployment(input: any, ctx: any) {
    const x = z
      .object({
        modelVersionId: z.string().uuid(),
        name: z.string(),
        deploymentType: z.enum([
          "SIMULATION",
          "SHADOW",
          "CANARY",
          "OPERATIONAL",
        ]),
        adapterType: z.string(),
        endpoint: z.string().url().optional(),
        credentialReference: z.string().optional(),
        runtimeImage: z.string(),
        runtimeImageHash: z.string().min(16),
        environment: z.string(),
        configurationBundleId: z.string().uuid(),
        producerId: z.string().uuid(),
        producerRegistrationId: z.string().uuid(),
        cameraId: z.string().uuid().optional(),
        rollbackTargetDeploymentId: z.string().uuid().optional(),
        scopes: z
          .array(
            z.object({
              facilityId: z.string().uuid().optional(),
              zoneId: z.string().uuid().optional(),
            }),
          )
          .min(1),
        trafficPercent: z.number().min(0).max(100).default(100),
      })
      .parse(input);
    const v = await this.requireVersion(x.modelVersionId, ctx.tenantId);
    if (
      x.deploymentType === "OPERATIONAL" &&
      !["APPROVED_FOR_OPERATIONAL_USE", "ACTIVE"].includes(v.lifecycle)
    )
      throw new Error("Unapproved model cannot deploy operationally");
    if (
      x.deploymentType === "SHADOW" &&
      ![
        "APPROVED_FOR_SHADOW",
        "APPROVED_FOR_OPERATIONAL_USE",
        "ACTIVE",
      ].includes(v.lifecycle)
    )
      throw new Error("Shadow approval required");
    if (x.deploymentType === "OPERATIONAL" && !x.rollbackTargetDeploymentId)
      throw new Error("Operational deployment requires rollback target");
    const reg = await db.producerRegistration.findFirst({
      where: {
        id: x.producerRegistrationId,
        producerId: x.producerId,
        status: "ACTIVE",
      },
    });
    if (!reg) throw new Error("Active Producer Registration required");
    const r = await db.$transaction(async (tx: any) => {
      const d = await tx.modelDeployment.create({
        data: {
          tenantId: ctx.tenantId,
          modelVersionId: x.modelVersionId,
          producerId: x.producerId,
          cameraId: x.cameraId,
          name: x.name,
          adapterType: x.adapterType,
          endpoint: x.endpoint,
          credentialReference: x.credentialReference,
          deploymentType: x.deploymentType,
          runtimeImage: x.runtimeImage,
          runtimeImageHash: x.runtimeImageHash,
          environment: x.environment,
          configurationBundleId: x.configurationBundleId,
          producerRegistrationId: x.producerRegistrationId,
          rollbackTargetDeploymentId: x.rollbackTargetDeploymentId,
          lifecycle: "DRAFT",
        },
      });
      for (const s of x.scopes)
        await tx.modelDeploymentScope.create({
          data: { deploymentId: d.id, ...s },
        });
      await tx.modelDeploymentTrafficPolicy.create({
        data: {
          deploymentId: d.id,
          trafficPercent: x.trafficPercent,
          selectionMethod: "DETERMINISTIC_SCOPE_HASH",
          effectiveFrom: new Date(),
        },
      });
      return d;
    });
    await this.event("ModelDeploymentCreated", `model-deployment:${r.id}`, {
      id: r.id,
    });
    return r;
  }
  listDeployments(tenantId: string) {
    return db.modelDeployment.findMany({
      where: { tenantId },
      include: { modelVersion: { include: { family: true } }, scopes: true },
      orderBy: { createdAt: "desc" },
    });
  }
  deployment(id: string, tenantId: string) {
    return db.modelDeployment.findFirst({
      where: { id, tenantId },
      include: {
        modelVersion: true,
        scopes: true,
        healthRecords: { orderBy: { assessedAt: "desc" } },
        producer: { include: { registrations: true } },
      },
    });
  }
  async activateDeployment(id: string, ctx: any) {
    const d = await this.deployment(id, ctx.tenantId);
    if (!d) throw new Error("Deployment not found");
    if (
      d.deploymentType === "OPERATIONAL" &&
      d.modelVersion.lifecycle !== "APPROVED_FOR_OPERATIONAL_USE"
    )
      throw new Error("Operational approval required");
    if (!d.producerRegistrationId)
      throw new Error("Producer Registration required");
    const r = await db.$transaction(async (tx: any) => {
      await tx.producerRegistration.update({
        where: { id: d.producerRegistrationId },
        data: { status: "ACTIVE" },
      });
      await tx.modelVersion.update({
        where: { id: d.modelVersionId },
        data: { lifecycle: "ACTIVE" },
      });
      return tx.modelDeployment.update({
        where: { id },
        data: { lifecycle: "ACTIVE", effectiveFrom: new Date() },
      });
    });
    await this.event("ModelDeploymentActivated", `model-deployment:${id}`, {
      id,
    });
    return r;
  }
  async disableDeployment(id: string, ctx: any) {
    const d = await this.deployment(id, ctx.tenantId);
    if (!d) throw new Error("Deployment not found");
    const r = await db.$transaction(async (tx: any) => {
      if (d.producerRegistrationId)
        await tx.producerRegistration.update({
          where: { id: d.producerRegistrationId },
          data: { status: "REVOKED" },
        });
      return tx.modelDeployment.update({
        where: { id },
        data: {
          lifecycle: "SUSPENDED",
          effectiveUntil: new Date(),
          deploymentType: "DISABLED",
        },
      });
    });
    await this.event("ModelDeploymentDisabled", `model-deployment:${id}`, {
      id,
    });
    return r;
  }
  async rollback(id: string, input: any, ctx: any) {
    const d = await this.deployment(id, ctx.tenantId);
    if (!d || !d.rollbackTargetDeploymentId)
      throw new Error("Approved rollback target required");
    const target = await this.deployment(
      d.rollbackTargetDeploymentId,
      ctx.tenantId,
    );
    if (!target) throw new Error("Rollback target unavailable");
    const reason = z.object({ reason: z.string().min(1) }).parse(input).reason;
    const r = await db.$transaction(async (tx: any) => {
      await tx.modelDeployment.update({
        where: { id },
        data: { lifecycle: "ROLLED_BACK", effectiveUntil: new Date() },
      });
      await tx.modelVersion.update({
        where: { id: d.modelVersionId },
        data: { lifecycle: "ROLLED_BACK" },
      });
      if (d.producerRegistrationId)
        await tx.producerRegistration.update({
          where: { id: d.producerRegistrationId },
          data: { status: "REVOKED" },
        });
      await tx.modelDeployment.update({
        where: { id: target.id },
        data: {
          lifecycle: "ACTIVE",
          effectiveFrom: new Date(),
          deploymentType: "OPERATIONAL",
        },
      });
      if (target.producerRegistrationId)
        await tx.producerRegistration.update({
          where: { id: target.producerRegistrationId },
          data: { status: "ACTIVE" },
        });
      return tx.modelDeploymentRollback.create({
        data: {
          deploymentId: id,
          replacedModelVersionId: d.modelVersionId,
          restoredDeploymentId: target.id,
          reason,
          rolledBackBy: ctx.userId,
          rolledBackAt: new Date(),
        },
      });
    });
    await this.event("ModelDeploymentRolledBack", `model-deployment:${id}`, {
      rollbackId: r.id,
    });
    return r;
  }
  health(id: string, tenantId: string) {
    return db.modelDeploymentHealth.findMany({
      where: { deploymentId: id, deployment: { tenantId } },
      orderBy: { assessedAt: "desc" },
    });
  }
  observations(id: string, tenantId: string) {
    return db.modelObservationLink.findMany({
      where: { deploymentId: id, deployment: { tenantId } },
      orderBy: { representedTime: "desc" },
    });
  }
  async compare(input: any, ctx: any) {
    const x = z
      .object({
        activeObservationId: z.string().uuid(),
        shadowObservationId: z.string().uuid(),
        artifactId: z.string().uuid(),
        cameraId: z.string().uuid(),
        zoneId: z.string().uuid(),
        representedTime: z.string().datetime(),
        active: z.object({
          count: z.number(),
          state: S.optional(),
          confidence: z.number(),
          latencyMs: z.number(),
        }),
        shadow: z.object({
          count: z.number(),
          state: S.optional(),
          confidence: z.number(),
          latencyMs: z.number(),
        }),
      })
      .parse(input);
    const n = (q: string | undefined) => (q ? Number(q.slice(1)) : undefined);
    const r = await db.modelComparison.create({
      data: {
        tenantId: ctx.tenantId,
        activeObservationId: x.activeObservationId,
        shadowObservationId: x.shadowObservationId,
        artifactId: x.artifactId,
        cameraId: x.cameraId,
        zoneId: x.zoneId,
        representedTime: new Date(x.representedTime),
        countDifference: x.shadow.count - x.active.count,
        candidateStateDifference:
          x.active.state && x.shadow.state
            ? Math.abs(n(x.active.state)! - n(x.shadow.state)!)
            : null,
        confidenceDifference: x.shadow.confidence - x.active.confidence,
        latencyDifferenceMs: x.shadow.latencyMs - x.active.latencyMs,
        sameArtifactDependency: true,
      },
    });
    return r;
  }
  comparisons(tenantId: string) {
    return db.modelComparison.findMany({
      where: { tenantId },
      orderBy: { createdAt: "desc" },
    });
  }
  drift(tenantId: string) {
    return db.modelDriftAssessment.findMany({
      where: { tenantId },
      orderBy: { assessedAt: "desc" },
    });
  }
  private requireVersion(id: string, tenantId: string) {
    return db.modelVersion.findFirstOrThrow({
      where: { id, family: { tenantId } },
    });
  }
  private event(eventType: string, subject: string, payload: any) {
    return db.outboxEvent.create({
      data: {
        eventType,
        eventVersion: 1,
        subject,
        payload,
        occurredAt: new Date(),
      },
    });
  }
}
export const modelManagementService = new ModelManagementService();
