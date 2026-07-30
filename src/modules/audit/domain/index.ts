export const moduleDomain = "audit" as const;

export interface AuditEventRecord {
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
  occurredAt: string;
  recordedAt: string;
}

export interface AuditRepository {
  record(
    event: Omit<AuditEventRecord, "id" | "recordedAt">,
  ): Promise<AuditEventRecord>;
  query(params: {
    actorId?: string;
    resourceType?: string;
    resourceId?: string;
    limit?: number;
  }): Promise<AuditEventRecord[]>;
}
