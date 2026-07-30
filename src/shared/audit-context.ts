import type { ActorId, TenantId } from "./ids";
import type { Branded } from "./branded";

export type ActorType = "user" | "system" | "service" | "model";

export interface AuditContext {
  actorId: Branded<string, "ActorId">;
  actorType: ActorType;
  tenantId: Branded<string, "TenantId">;
  requestId: Branded<string, "RequestId">;
  correlationId: Branded<string, "CorrelationId">;
  causationId?: Branded<string, "CausationId">;
  traceId?: Branded<string, "TraceId">;
  timestamp: string;
}

export function createAuditContext(params: {
  actorId: string;
  actorType: ActorType;
  tenantId: string;
  requestId: string;
  correlationId: string;
  causationId?: string;
  traceId?: string;
  timestamp?: string;
}): AuditContext {
  return {
    actorId: params.actorId as Branded<string, "ActorId">,
    actorType: params.actorType,
    tenantId: params.tenantId as Branded<string, "TenantId">,
    requestId: params.requestId as Branded<string, "RequestId">,
    correlationId: params.correlationId as Branded<string, "CorrelationId">,
    ...(params.causationId
      ? { causationId: params.causationId as Branded<string, "CausationId"> }
      : {}),
    ...(params.traceId
      ? { traceId: params.traceId as Branded<string, "TraceId"> }
      : {}),
    timestamp: params.timestamp ?? new Date().toISOString(),
  };
}

export type { ActorId, TenantId };
