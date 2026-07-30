import type { PrismaClient } from "@prisma/client";
import type { AuditRepository, AuditEventRecord } from "../domain";

export class PrismaAuditRepository implements AuditRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async record(
    event: Omit<AuditEventRecord, "id" | "recordedAt">,
  ): Promise<AuditEventRecord> {
    const row = await this.prisma.auditEvent.create({
      data: {
        actorId: event.actorId,
        actorType: event.actorType,
        tenantId: event.tenantId,
        action: event.action,
        resourceType: event.resourceType,
        resourceId: event.resourceId,
        details: (event.details as object) ?? null,
        requestId: event.requestId,
        correlationId: event.correlationId,
        causationId: event.causationId,
        traceId: event.traceId,
        occurredAt: new Date(event.occurredAt),
      },
    });
    return this.toRecord(row);
  }

  async query(params: {
    actorId?: string;
    resourceType?: string;
    resourceId?: string;
    limit?: number;
  }): Promise<AuditEventRecord[]> {
    const where: Record<string, unknown> = {};
    if (params.actorId) where.actorId = params.actorId;
    if (params.resourceType) where.resourceType = params.resourceType;
    if (params.resourceId) where.resourceId = params.resourceId;

    const rows = await this.prisma.auditEvent.findMany({
      where,
      orderBy: { occurredAt: "desc" },
      take: params.limit ?? 50,
    });
    return rows.map((r) => this.toRecord(r));
  }

  private toRecord(row: {
    id: string;
    actorId: string | null;
    actorType: string | null;
    tenantId: string | null;
    action: string;
    resourceType: string;
    resourceId: string | null;
    details: unknown;
    requestId: string | null;
    correlationId: string | null;
    causationId: string | null;
    traceId: string | null;
    occurredAt: Date;
    recordedAt: Date;
  }): AuditEventRecord {
    return {
      id: row.id,
      actorId: row.actorId,
      actorType: row.actorType,
      tenantId: row.tenantId,
      action: row.action,
      resourceType: row.resourceType,
      resourceId: row.resourceId,
      details: row.details,
      requestId: row.requestId,
      correlationId: row.correlationId,
      causationId: row.causationId,
      traceId: row.traceId,
      occurredAt: row.occurredAt.toISOString(),
      recordedAt: row.recordedAt.toISOString(),
    };
  }
}
