import { CandidateState, Prisma, type PrismaClient } from "@prisma/client";
import {
  datasetCreateSchema,
  qualityClass,
  snapshotCreateSchema,
  splitForKey,
  stableHash,
  versionCreateSchema,
} from "../domain";
export class DatasetError extends Error {
  constructor(
    message: string,
    public status = 400,
    public code = "DATASET_ERROR",
  ) {
    super(message);
  }
}
type Ctx = { tenantId: string; actorUserId: string; correlationId?: string };

const asCandidateState = (
  value: string | null | undefined,
): CandidateState | null =>
  value && Object.values(CandidateState).includes(value as CandidateState)
    ? (value as CandidateState)
    : null;
const asInputJson = (
  value: Prisma.JsonValue,
): Prisma.InputJsonValue | typeof Prisma.JsonNull =>
  value === null ? Prisma.JsonNull : (value as Prisma.InputJsonValue);
const mutable = (v: any) => {
  if (
    [
      "FROZEN",
      "RELEASED",
      "SUPERSEDED",
      "WITHDRAWN",
      "RETIRED",
      "DELETED_UNDER_POLICY",
    ].includes(v.lifecycle)
  )
    throw new DatasetError(
      "Dataset Version is immutable",
      409,
      "DATASET_VERSION_IMMUTABLE",
    );
};
export class DatasetService {
  constructor(private prisma: PrismaClient) {}
  async createSnapshot(raw: unknown, ctx: Ctx) {
    const x = snapshotCreateSchema.parse(raw);
    const source = await this.resolveSource(
      x.sourceType,
      x.sourceId,
      ctx.tenantId,
    );
    if (!source) throw new DatasetError("Source not found", 404);
    const sourceIdentityHash = stableHash({
      sourceType: x.sourceType,
      sourceId: x.sourceId,
      type: x.type,
    });
    const qc = qualityClass({
      origin: x.labelOrigin,
      validated: x.sourceType === "VALIDATION_RECORD",
      independent: x.labelOrigin === "INDEPENDENT_FIELD_REFERENCE",
      entropy: source.entropy ?? undefined,
      margin: source.margin ?? undefined,
      limitations: source.limitations,
    });
    const candidateState =
      x.labelOrigin === "AMEF_SAFE_ABSTENTION"
        ? null
        : asCandidateState(x.candidateState ?? source.candidateState);
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.snapshot.findUnique({
        where: {
          tenantId_sourceIdentityHash: {
            tenantId: ctx.tenantId,
            sourceIdentityHash,
          },
        },
      });
      if (existing) return existing;
      const s = await tx.snapshot.create({
        data: {
          tenantId: ctx.tenantId,
          type: x.type,
          facilityId: x.facilityId ?? source.facilityId,
          zoneId: x.zoneId ?? source.zoneId,
          zoneVersionId: source.zoneVersionId,
          referenceTime: x.referenceTime,
          sourceIdentityHash,
          configurationBundleId: source.configurationBundleId,
          candidateState,
          estimateId: x.sourceType === "ESTIMATE" ? x.sourceId : null,
          safeAbstentionId:
            x.sourceType === "SAFE_ABSTENTION" ? x.sourceId : null,
          labelOrigin: x.labelOrigin,
          qualityClass: qc as any,
          sourceSummary: source.summary as Prisma.InputJsonValue,
          diagnostics: source.diagnostics as Prisma.InputJsonValue,
          privacyState: {
            status: "MINIMIZED",
            exportRawPrivateArtifact: false,
          },
          integrityHash: stableHash({ sourceIdentityHash, qc, source }),
          sources: {
            create: {
              sourceType: x.sourceType,
              sourceId: x.sourceId,
              sourceHash: source.integrityHash,
              lineage: { authoritative: true },
            },
          },
          labels: {
            create: {
              origin: x.labelOrigin,
              candidateState,
              value: source.label as Prisma.InputJsonValue,
              provenance: {
                sourceType: x.sourceType,
                sourceId: x.sourceId,
                notGroundTruth: x.labelOrigin.startsWith("AMEF_"),
              },
              governedImportId: x.governedImportId,
            },
          },
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "SnapshotCreated",
          eventVersion: 1,
          subject: `snapshot:${s.id}`,
          payload: { snapshotId: s.id },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
        },
      });
      return s;
    });
  }
  private async resolveSource(t: string, id: string, tenantId: string) {
    if (t === "ESTIMATE") {
      const e = await this.prisma.estimate.findFirst({
        where: { id, tenantId },
      });
      if (!e) return null;
      return {
        facilityId: e.facilityId,
        zoneId: e.zoneId,
        zoneVersionId: e.zoneVersionId,
        configurationBundleId: e.configurationBundleId,
        candidateState: e.candidateState,
        entropy: Number(e.normalizedEntropy),
        margin: Number(e.supportMargin),
        limitations: e.limitations,
        integrityHash: e.integrityHash,
        label: {
          candidateState: e.candidateState,
          occupancyRatio: e.occupancyRatio,
        },
        summary: {
          estimateId: e.id,
          confidence: e.confidenceScore,
          referenceTime: e.referenceTime,
        },
        diagnostics: {
          entropy: e.normalizedEntropy,
          margin: e.supportMargin,
          totalContribution: e.totalEffectiveContribution,
          informationGroups: e.informationGroupCount,
        },
      };
    }
    if (t === "SAFE_ABSTENTION") {
      const s = await this.prisma.safeAbstention.findFirst({
        where: { id, tenantId },
      });
      if (!s) return null;
      return {
        facilityId: s.facilityId,
        zoneId: s.zoneId,
        zoneVersionId: s.zoneVersionId,
        configurationBundleId: s.configurationBundleId,
        candidateState: null,
        entropy: null,
        margin: null,
        limitations: [],
        integrityHash: s.integrityHash,
        label: { safeAbstention: true, reasons: s.insufficiencyReasons },
        summary: { safeAbstentionId: s.id, referenceTime: s.referenceTime },
        diagnostics: s.supportingDiagnostics,
      };
    }
    if (t === "VALIDATION_RECORD") {
      const v = await this.prisma.validationRecord.findFirst({
        where: { id, comparison: { tenantId } },
      });
      if (!v) return null;
      return {
        facilityId: null,
        zoneId: null,
        zoneVersionId: null,
        configurationBundleId: null,
        candidateState: null,
        entropy: null,
        margin: null,
        limitations: v.limitations as any[],
        integrityHash: stableHash(v),
        label: { validationOutcome: v.outcome },
        summary: { validationRecordId: v.id },
        diagnostics: {},
      };
    }
    return null;
  }
  async listSnapshots(tenantId: string) {
    return this.prisma.snapshot.findMany({
      where: { tenantId },
      include: {
        labels: true,
        eligibilityAssessments: { orderBy: { assessedAt: "desc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
  }
  async getSnapshot(id: string, tenantId: string) {
    return this.prisma.snapshot.findFirst({
      where: { id, tenantId },
      include: {
        sources: true,
        artifactReferences: true,
        labels: true,
        eligibilityAssessments: true,
        qualityAssessments: true,
      },
    });
  }
  async assessSnapshot(id: string, ctx: Ctx) {
    const s = await this.getSnapshot(id, ctx.tenantId);
    if (!s) throw new DatasetError("Snapshot not found", 404);
    const checks = {
      sourceComplete: s.sources.length > 0,
      labelOriginValid: s.labelOrigin !== "UNKNOWN_LABEL_ORIGIN",
      safeAbstentionNoState:
        s.labelOrigin !== "AMEF_SAFE_ABSTENTION" || !s.candidateState,
      privacyAllowed: (s.privacyState as any)?.status !== "BLOCKED",
      lineageComplete: !!s.integrityHash,
    };
    const pass = Object.values(checks).every(Boolean);
    const outcome = pass
      ? "ELIGIBLE"
      : Object.values(checks).some(Boolean)
        ? "ELIGIBLE_WITH_LIMITATIONS"
        : "NOT_ELIGIBLE";
    return this.prisma.$transaction(async (tx) => {
      const a = await tx.snapshotEligibilityAssessment.create({
        data: {
          snapshotId: id,
          outcome: outcome as any,
          criteria: checks,
          limitations: Object.entries(checks)
            .filter(([, v]) => !v)
            .map(([k]) => k),
          assessedBy: ctx.actorUserId,
          configurationVersionIds: [],
          integrityHash: stableHash({ id, checks, outcome }),
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType:
            outcome === "NOT_ELIGIBLE"
              ? "SnapshotRejected"
              : "SnapshotEligibilityAssessed",
          eventVersion: 1,
          subject: `snapshot:${id}`,
          payload: { snapshotId: id, assessmentId: a.id, outcome },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
        },
      });
      return a;
    });
  }
  async createDataset(raw: unknown, ctx: Ctx) {
    const x = datasetCreateSchema.parse(raw);
    return this.prisma.$transaction(async (tx) => {
      const d = await tx.dataset.create({
        data: {
          tenantId: ctx.tenantId,
          code: x.code,
          name: x.name,
          description: x.description,
          purpose: x.purpose,
          ownerId: ctx.actorUserId,
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "DatasetCreated",
          eventVersion: 1,
          subject: `dataset:${d.id}`,
          payload: { datasetId: d.id },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
        },
      });
      return d;
    });
  }
  async listDatasets(tenantId: string) {
    return this.prisma.dataset.findMany({
      where: { tenantId },
      include: { versions: { orderBy: { versionNumber: "desc" }, take: 1 } },
      orderBy: { createdAt: "desc" },
    });
  }
  async getDataset(id: string, tenantId: string) {
    return this.prisma.dataset.findFirst({
      where: { id, tenantId },
      include: { versions: { orderBy: { versionNumber: "desc" } } },
    });
  }
  async createVersion(datasetId: string, raw: unknown, ctx: Ctx) {
    const x = versionCreateSchema.parse(raw);
    const d = await this.prisma.dataset.findFirst({
      where: { id: datasetId, tenantId: ctx.tenantId },
    });
    if (!d) throw new DatasetError("Dataset not found", 404);
    const m = await this.prisma.datasetVersion.aggregate({
      where: { datasetId },
      _max: { versionNumber: true },
    });
    return this.prisma.$transaction(async (tx) => {
      const v = await tx.datasetVersion.create({
        data: {
          datasetId,
          versionNumber: (m._max.versionNumber ?? 0) + 1,
          schemaVersion: x.schemaVersion,
          purpose: x.purpose,
          criteria: x.criteria as any,
          privacyPolicy: x.privacyPolicy as any,
          createdBy: ctx.actorUserId,
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "DatasetVersionCreated",
          eventVersion: 1,
          subject: `dataset-version:${v.id}`,
          payload: { datasetVersionId: v.id },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
        },
      });
      return v;
    });
  }
  async getVersion(id: string, tenantId: string) {
    return this.prisma.datasetVersion.findFirst({
      where: { id, dataset: { tenantId } },
      include: {
        dataset: true,
        samples: {
          include: {
            memberships: { include: { snapshot: true } },
            labels: true,
            split: true,
          },
        },
        duplicateGroups: true,
        pipelines: true,
        exports: true,
        approvals: true,
      },
    });
  }
  async addSamples(versionId: string, snapshotIds: string[], ctx: Ctx) {
    const v = await this.getVersion(versionId, ctx.tenantId);
    if (!v) throw new DatasetError("Version not found", 404);
    mutable(v);
    return this.prisma.$transaction(async (tx) => {
      const out = [];
      for (const snapshotId of snapshotIds) {
        const s = await tx.snapshot.findFirst({
          where: { id: snapshotId, tenantId: ctx.tenantId },
        });
        if (!s) continue;
        const stableSampleKey = stableHash({
          snapshotId,
          sourceIdentityHash: s.sourceIdentityHash,
        });
        const sample = await tx.datasetSample.upsert({
          where: { versionId_stableSampleKey: { versionId, stableSampleKey } },
          update: {},
          create: {
            versionId,
            stableSampleKey,
            qualityClass: s.qualityClass,
            privacyState: asInputJson(s.privacyState),
            lineageHash: stableHash({
              snapshotId,
              snapshotHash: s.integrityHash,
            }),
          },
        });
        await tx.datasetSampleMembership.upsert({
          where: { versionId_snapshotId: { versionId, snapshotId } },
          update: {},
          create: {
            versionId,
            sampleId: sample.id,
            snapshotId,
            addedBy: ctx.actorUserId,
            reason: "ELIGIBLE_SNAPSHOT",
          },
        });
        const labels = await tx.snapshotLabel.findMany({
          where: { snapshotId },
        });
        for (const l of labels)
          await tx.datasetLabel
            .create({
              data: {
                versionId,
                sampleId: sample.id,
                origin: l.origin,
                candidateState: l.candidateState,
                value: asInputJson(l.value),
                provenance: asInputJson(l.provenance),
              },
            })
            .catch(() => {});
        out.push(sample);
      }
      await tx.datasetVersion.update({
        where: { id: versionId },
        data: { lifecycle: "ASSEMBLING" },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "DatasetSampleAdded",
          eventVersion: 1,
          subject: `dataset-version:${versionId}`,
          payload: { datasetVersionId: versionId, count: out.length },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
        },
      });
      return out;
    });
  }
  async generateSplits(versionId: string, ctx: Ctx) {
    const v = await this.getVersion(versionId, ctx.tenantId);
    if (!v) throw new DatasetError("Version not found", 404);
    mutable(v);
    return this.prisma.$transaction(async (tx) => {
      const samples = await tx.datasetSample.findMany({
        where: { versionId },
        include: { memberships: { include: { snapshot: true } } },
      });
      const grouping = new Map<string, string>();
      for (const s of samples) {
        const snap = s.memberships[0]?.snapshot;
        const key = String(
          (snap?.sourceSummary as any)?.artifactHash ??
            snap?.zoneId + ":" + snap?.referenceTime.toISOString().slice(0, 10),
        );
        const split = grouping.get(key) ?? splitForKey(key);
        grouping.set(key, split);
        await tx.datasetSplit.upsert({
          where: { sampleId: s.id },
          update: { split: split as any, groupingKey: key },
          create: {
            versionId,
            sampleId: s.id,
            split: split as any,
            strategy: "GROUPED_TEMPORAL_HASH_V1",
            groupingKey: key,
            rationale: { preventsSameSceneLeakage: true },
          },
        });
      }
      await tx.outboxEvent.create({
        data: {
          eventType: "DatasetSplitsGenerated",
          eventVersion: 1,
          subject: `dataset-version:${versionId}`,
          payload: { datasetVersionId: versionId, count: samples.length },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
        },
      });
      return { count: samples.length, strategy: "GROUPED_TEMPORAL_HASH_V1" };
    });
  }
  async lifecycle(versionId: string, action: string, ctx: Ctx) {
    const v = await this.getVersion(versionId, ctx.tenantId);
    if (!v) throw new DatasetError("Version not found", 404);
    if (action !== "withdraw") mutable(v);
    return this.prisma.$transaction(async (tx) => {
      let lifecycle: any = v.lifecycle,
        event = "";
      if (action === "review") {
        lifecycle = "UNDER_REVIEW";
        event = "DatasetVersionReviewed";
        await tx.datasetApproval.create({
          data: { versionId, status: "PENDING", submittedBy: ctx.actorUserId },
        });
      } else if (action === "freeze") {
        const missing = await tx.datasetSample.count({
          where: { versionId, split: null },
        });
        if (missing)
          throw new DatasetError(
            "All samples require immutable split before freeze",
            409,
            "SPLIT_REQUIRED",
          );
        const samples = await tx.datasetSample.findMany({
          where: { versionId },
          include: { labels: true, split: true },
        });
        lifecycle = "FROZEN";
        event = "DatasetVersionFrozen";
        await tx.datasetVersion.update({
          where: { id: versionId },
          data: { contentHash: stableHash(samples), frozenAt: new Date() },
        });
      } else if (action === "release") {
        if (v.lifecycle !== "FROZEN")
          throw new DatasetError("Only frozen version can be released", 409);
        lifecycle = "RELEASED";
        event = "DatasetVersionReleased";
      } else if (action === "withdraw") {
        lifecycle = "WITHDRAWN";
        event = "DatasetVersionWithdrawn";
        await tx.datasetWithdrawal.create({
          data: {
            versionId,
            status: "APPLIED",
            reason: "CONTROLLED_WITHDRAWAL",
            requestedBy: ctx.actorUserId,
          },
        });
      }
      if (action !== "freeze")
        await tx.datasetVersion.update({
          where: { id: versionId },
          data: {
            lifecycle,
            releasedAt: action === "release" ? new Date() : undefined,
          },
        });
      await tx.outboxEvent.create({
        data: {
          eventType: event,
          eventVersion: 1,
          subject: `dataset-version:${versionId}`,
          payload: { datasetVersionId: versionId },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
        },
      });
      return tx.datasetVersion.findUnique({ where: { id: versionId } });
    });
  }
  async createExport(versionId: string, format: string, ctx: Ctx) {
    const v = await this.getVersion(versionId, ctx.tenantId);
    if (!v) throw new DatasetError("Version not found", 404);
    if (!["FROZEN", "RELEASED"].includes(v.lifecycle))
      throw new DatasetError("Export requires frozen version", 409);
    const samples = await this.prisma.datasetSample.findMany({
      where: { versionId },
      include: {
        memberships: {
          include: { snapshot: { include: { artifactReferences: true } } },
        },
        labels: true,
        split: true,
      },
    });
    const manifest = {
      dataset: {
        id: v.datasetId,
        versionId: v.id,
        versionNumber: v.versionNumber,
      },
      schemaVersion: v.schemaVersion,
      format,
      samples: samples.map((s) => ({
        id: s.id,
        qualityClass: s.qualityClass,
        split: s.split?.split,
        labelOrigins: s.labels.map((l) => l.origin),
        candidateStates: s.labels.map((l) => l.candidateState).filter(Boolean),
        artifacts: s.memberships
          .flatMap((m) => m.snapshot.artifactReferences)
          .filter((a) => (a.privacyState as any)?.exportAllowed === true)
          .map((a) => ({
            artifactId: a.artifactId,
            contentHash: a.contentHash,
          })),
      })),
      privacy: { rawPrivateArtifactsExcluded: true },
      lineageHash: stableHash(samples),
    };
    return this.prisma.$transaction(async (tx) => {
      const e = await tx.datasetExport.create({
        data: {
          versionId,
          format: format as any,
          status: "COMPLETED",
          manifest: manifest as any,
          contentHash: stableHash(manifest),
          privacyStatus: { passed: true, rawPrivateArtifactsExcluded: true },
          restrictions: { researchUseOnly: true },
          requestedBy: ctx.actorUserId,
          completedAt: new Date(),
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "DatasetExportCompleted",
          eventVersion: 1,
          subject: `dataset-export:${e.id}`,
          payload: { exportId: e.id },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
        },
      });
      return e;
    });
  }
  async getExport(id: string, tenantId: string) {
    return this.prisma.datasetExport.findFirst({
      where: { id, version: { dataset: { tenantId } } },
    });
  }
}
