import { randomUUID } from "crypto";
import type { Branded } from "./branded";
import type {
  ActorId,
  TenantId,
  RequestId,
  CorrelationId,
  CausationId,
  TraceId,
} from "./ids";

export interface RequestContext {
  requestId: Branded<string, "RequestId">;
  correlationId: Branded<string, "CorrelationId">;
  causationId?: Branded<string, "CausationId">;
  actorId?: Branded<string, "ActorId">;
  actorType?: "user" | "system" | "service" | "model";
  tenantId?: Branded<string, "TenantId">;
  traceId?: Branded<string, "TraceId">;
}

export interface RequestContextHeaders {
  requestId?: string;
  correlationId?: string;
  causationId?: string;
  actorId?: string;
  actorType?: string;
  tenantId?: string;
  traceId?: string;
}

export function createRequestContext(
  headers: RequestContextHeaders,
): RequestContext {
  const requestId = (headers.requestId || randomUUID()) as Branded<
    string,
    "RequestId"
  >;
  const correlationId = (headers.correlationId ||
    headers.requestId ||
    randomUUID()) as Branded<string, "CorrelationId">;

  return {
    requestId,
    correlationId,
    ...(headers.causationId
      ? {
          causationId: headers.causationId as Branded<string, "CausationId">,
        }
      : {}),
    ...(headers.actorId
      ? { actorId: headers.actorId as Branded<string, "ActorId"> }
      : {}),
    ...(headers.actorType
      ? {
          actorType: headers.actorType as
            "user" | "system" | "service" | "model",
        }
      : {}),
    ...(headers.tenantId
      ? { tenantId: headers.tenantId as Branded<string, "TenantId"> }
      : {}),
    ...(headers.traceId
      ? { traceId: headers.traceId as Branded<string, "TraceId"> }
      : {}),
  };
}

export function extractRequestHeaders(
  headers: Record<string, string | string[] | undefined>,
): RequestContextHeaders {
  function get(name: string): string | undefined {
    const v = headers[name.toLowerCase()] ?? headers[name];
    return Array.isArray(v) ? v[0] : v;
  }
  return {
    requestId: get("x-request-id"),
    correlationId: get("x-correlation-id"),
    causationId: get("x-causation-id"),
    actorId: get("x-actor-id"),
    actorType: get("x-actor-type"),
    tenantId: get("x-tenant-id"),
    traceId: get("x-trace-id"),
  };
}

export type {
  ActorId,
  TenantId,
  RequestId,
  CorrelationId,
  CausationId,
  TraceId,
};
