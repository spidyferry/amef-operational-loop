import { canonicalize, integrityHash } from "../domain/trace-domain";
type PrismaLike = any;
export class AuditIntegrityService {
  constructor(private db: PrismaLike) {}
  async append(eventId: string, tenantId: string) {
    return this.db.$transaction(async (tx: any) => {
      const event = await tx.auditEvent.findFirst({
        where: { id: eventId, tenantId },
      });
      if (!event) throw new Error("AUDIT_EVENT_NOT_FOUND");
      const last = await tx.auditIntegrityLink.findFirst({
        where: { tenantId, segmentKey: "material-v1" },
        orderBy: { sequenceNumber: "desc" },
      });
      const payload = {
        id: event.id,
        tenantId: event.tenantId,
        action: event.action,
        resourceType: event.resourceType,
        resourceId: event.resourceId,
        requestId: event.requestId,
        correlationId: event.correlationId,
        causationId: event.causationId,
        traceId: event.traceId,
        occurredAt: event.occurredAt,
        recordedAt: event.recordedAt,
        details: event.details,
      };
      const hash = integrityHash(payload, last?.currentHash);
      return tx.auditIntegrityLink.create({
        data: {
          tenantId,
          auditEventId: event.id,
          segmentKey: "material-v1",
          sequenceNumber: (last?.sequenceNumber ?? 0n) + 1n,
          previousHash: last?.currentHash,
          currentHash: hash,
          canonicalVersion: "canonical-json-v1",
        },
      });
    });
  }
  async verify(tenantId: string) {
    const links = await this.db.auditIntegrityLink.findMany({
      where: { tenantId, segmentKey: "material-v1" },
      orderBy: { sequenceNumber: "asc" },
    });
    if (!links.length) return { status: "EMPTY_CHAIN", checked: 0, issues: [] };
    const issues: any[] = [];
    let previous: string | null = null;
    for (const l of links) {
      if (l.previousHash !== previous)
        issues.push({
          type: "MISSING_LINK",
          sequence: String(l.sequenceNumber),
        });
      const event = await this.db.auditEvent.findUnique({
        where: { id: l.auditEventId },
      });
      if (!event) {
        issues.push({ type: "MISSING_EVENT", eventId: l.auditEventId });
        continue;
      }
      const payload = {
        id: event.id,
        tenantId: event.tenantId,
        action: event.action,
        resourceType: event.resourceType,
        resourceId: event.resourceId,
        requestId: event.requestId,
        correlationId: event.correlationId,
        causationId: event.causationId,
        traceId: event.traceId,
        occurredAt: event.occurredAt,
        recordedAt: event.recordedAt,
        details: event.details,
      };
      const expected = integrityHash(payload, previous);
      if (expected !== l.currentHash)
        issues.push({ type: "HASH_MISMATCH", eventId: l.auditEventId });
      previous = l.currentHash;
    }
    return {
      status: issues.some((x) => x.type === "HASH_MISMATCH")
        ? "HASH_MISMATCH"
        : issues.length
          ? "MISSING_LINK"
          : "VERIFIED",
      checked: links.length,
      issues,
      canonicalPreview: canonicalize({ tenantId, checked: links.length }),
    };
  }
}
