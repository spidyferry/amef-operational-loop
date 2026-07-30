import { Prisma, type PrismaClient } from "@prisma/client";

export type EvidenceViewer = {
  tenantId: string;
  userId: string;
  canTrace: boolean;
  canReadAllObservations: boolean;
};

export type EvidenceFilters = {
  observationId?: string;
  facilityId?: string;
  zoneId?: string;
  zoneVersionId?: string;
  producerId?: string;
  purpose?: string;
  observationMode?: string;
  claimType?: string;
  lifecycle?: string;
  artifactId?: string;
  qualificationOutcome?: string;
  representedFrom?: Date;
  representedTo?: Date;
  establishedFrom?: Date;
  establishedTo?: Date;
  cursorTime?: Date;
  cursorId?: string;
  limit?: number;
};

export class EvidenceRepositoryError extends Error {
  constructor(
    message: string,
    public status = 400,
    public code = "EVIDENCE_REPOSITORY_ERROR",
  ) {
    super(message);
  }
}

const includeTrace = {
  observation: {
    select: {
      id: true,
      producerId: true,
      representedTime: true,
      recordedTime: true,
      observationMode: true,
    },
  },
  claim: true,
  qualificationRecord: { include: { limitations: true, ruleExecutions: true } },
  zoneVersion: true,
  producer: { select: { id: true, name: true, producerType: true } },
  artifactReferences: {
    include: {
      artifact: {
        select: { id: true, privacyClass: true, retentionStatus: true },
      },
    },
  },
  redactions: { orderBy: { redactedAt: "desc" as const } },
  supersedes: true,
  supersededBy: true,
};

export class EvidenceRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async list(viewer: EvidenceViewer, filters: EvidenceFilters = {}) {
    const limit = Math.min(Math.max(filters.limit ?? 50, 1), 100);
    const where: Prisma.EvidenceWhereInput = {
      tenantId: viewer.tenantId,
      observationId: filters.observationId,
      facilityId: filters.facilityId,
      zoneId: filters.zoneId,
      zoneVersionId: filters.zoneVersionId,
      producerId: filters.producerId,
      purpose: filters.purpose,
      observationMode: filters.observationMode,
      qualifiedSemantics: filters.claimType,
      lifecycle: filters.lifecycle,
      representedTime:
        filters.representedFrom || filters.representedTo
          ? { gte: filters.representedFrom, lt: filters.representedTo }
          : undefined,
      establishedAt:
        filters.establishedFrom || filters.establishedTo
          ? { gte: filters.establishedFrom, lt: filters.establishedTo }
          : undefined,
      artifactReferences: filters.artifactId
        ? { some: { artifactId: filters.artifactId } }
        : undefined,
      qualificationRecord: filters.qualificationOutcome
        ? { outcome: filters.qualificationOutcome }
        : undefined,
      AND: [
        filters.cursorTime && filters.cursorId
          ? {
              OR: [
                { establishedAt: { lt: filters.cursorTime } },
                {
                  establishedAt: filters.cursorTime,
                  id: { lt: filters.cursorId },
                },
              ],
            }
          : {},
        viewer.canTrace || viewer.canReadAllObservations
          ? {}
          : {
              observation: {
                submissions: { some: { actorUserId: viewer.userId } },
              },
            },
      ],
    };
    const rows = await this.prisma.evidence.findMany({
      where,
      include: includeTrace,
      orderBy: [{ establishedAt: "desc" }, { id: "desc" }],
      take: limit + 1,
    });
    const hasMore = rows.length > limit;
    const items = rows
      .slice(0, limit)
      .map((row) => (viewer.canTrace ? row : this.toContributorView(row)));
    const last = rows[Math.min(rows.length, limit) - 1];
    return {
      items,
      nextCursor:
        hasMore && last
          ? `${last.establishedAt.toISOString()}|${last.id}`
          : null,
    };
  }

  async get(id: string, viewer: EvidenceViewer) {
    const row = await this.prisma.evidence.findFirst({
      where: { id, tenantId: viewer.tenantId },
      include: includeTrace,
    });
    if (!row)
      throw new EvidenceRepositoryError(
        "Evidence not found",
        404,
        "EVIDENCE_NOT_FOUND",
      );
    if (!viewer.canTrace && !viewer.canReadAllObservations) {
      const owns = await this.prisma.observationSubmission.count({
        where: { observationId: row.observationId, actorUserId: viewer.userId },
      });
      if (!owns)
        throw new EvidenceRepositoryError(
          "Evidence access denied",
          403,
          "EVIDENCE_ACCESS_DENIED",
        );
      return this.toContributorView(row);
    }
    return row;
  }

  async lineage(id: string, viewer: EvidenceViewer) {
    const evidence = await this.get(id, viewer);
    if (!viewer.canTrace) return evidence;
    return evidence;
  }

  listForObservation(observationId: string, viewer: EvidenceViewer) {
    return this.list(viewer, { observationId, limit: 100 });
  }

  async redact(
    id: string,
    input: { reasonCode: string; fields: string[]; notes?: string },
    viewer: EvidenceViewer,
  ) {
    if (!viewer.canTrace)
      throw new EvidenceRepositoryError(
        "Redaction requires trace permission",
        403,
        "EVIDENCE_REDACTION_DENIED",
      );
    return this.prisma.$transaction(async (tx) => {
      const current = await tx.evidence.findFirst({
        where: { id, tenantId: viewer.tenantId },
      });
      if (!current)
        throw new EvidenceRepositoryError(
          "Evidence not found",
          404,
          "EVIDENCE_NOT_FOUND",
        );
      const redaction = await tx.evidenceRedaction.create({
        data: {
          evidenceId: id,
          reasonCode: input.reasonCode,
          redactedFields: input.fields,
          notes: input.notes,
          actorUserId: viewer.userId,
        },
      });
      await tx.evidence.update({
        where: { id },
        data: { lifecycle: "REDACTED" },
      });
      await tx.auditEvent.create({
        data: {
          actorId: viewer.userId,
          actorType: "user",
          tenantId: viewer.tenantId,
          action: "evidence.redact",
          resourceType: "evidence",
          resourceId: id,
          details: { reasonCode: input.reasonCode, fields: input.fields },
          occurredAt: new Date(),
        },
      });
      return redaction;
    });
  }

  private toContributorView(row: any) {
    return {
      id: row.id,
      observationId: row.observationId,
      claimId: row.claimId,
      purpose: row.purpose,
      qualifiedSemantics: row.qualifiedSemantics,
      normalizedValue: row.normalizedValue,
      unit: row.unit,
      representedTime: row.representedTime,
      timePrecision: row.timePrecision,
      limitations: row.limitations,
      establishedAt: row.establishedAt,
      lifecycle: row.lifecycle,
      integrityHash: row.integrityHash,
      qualificationRecord: {
        id: row.qualificationRecord.id,
        outcome: row.qualificationRecord.outcome,
      },
    };
  }
}
