import { describe, it, expect } from "vitest";
import {
  createRequestContext,
  extractRequestHeaders,
} from "@/shared/request-context";

describe("Request context", () => {
  it("creates context from provided headers", () => {
    const ctx = createRequestContext({
      requestId: "req-123",
      correlationId: "corr-456",
      actorId: "user-789",
      actorType: "user",
      tenantId: "tenant-001",
    });
    expect(ctx.requestId).toBe("req-123");
    expect(ctx.correlationId).toBe("corr-456");
    expect(ctx.actorId).toBe("user-789");
    expect(ctx.actorType).toBe("user");
    expect(ctx.tenantId).toBe("tenant-001");
  });

  it("generates requestId when not provided", () => {
    const ctx = createRequestContext({});
    expect(ctx.requestId).toBeDefined();
    expect(ctx.requestId.length).toBeGreaterThan(0);
  });

  it("defaults correlationId to requestId when not provided", () => {
    const ctx = createRequestContext({ requestId: "req-123" });
    expect(ctx.correlationId).toBe("req-123");
  });

  it("extracts headers from a Headers-like object", () => {
    const headers = {
      "x-request-id": "req-abc",
      "x-correlation-id": "corr-def",
      "x-actor-id": "user-ghi",
      "x-actor-type": "system",
    };
    const extracted = extractRequestHeaders(headers);
    expect(extracted.requestId).toBe("req-abc");
    expect(extracted.correlationId).toBe("corr-def");
    expect(extracted.actorId).toBe("user-ghi");
    expect(extracted.actorType).toBe("system");
  });

  it("handles array header values by taking first", () => {
    const headers = {
      "x-request-id": ["req-1", "req-2"],
    };
    const extracted = extractRequestHeaders(headers);
    expect(extracted.requestId).toBe("req-1");
  });

  it("handles missing headers gracefully", () => {
    const extracted = extractRequestHeaders({});
    expect(extracted.requestId).toBeUndefined();
    expect(extracted.correlationId).toBeUndefined();
  });
});
