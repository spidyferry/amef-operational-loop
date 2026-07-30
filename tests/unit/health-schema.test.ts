import { describe, it, expect } from "vitest";
import { z } from "zod";

const healthResponseSchema = z.object({
  status: z.string(),
  timestamp: z.string(),
});

const readinessResponseSchema = z.object({
  status: z.enum(["ready", "unready"]),
  checks: z.object({
    database: z.boolean(),
    minio: z.boolean(),
    env: z.boolean(),
  }),
  timestamp: z.string(),
});

describe("Health response schemas", () => {
  it("validates liveness response shape", () => {
    const sample = {
      status: "alive",
      timestamp: new Date().toISOString(),
    };
    expect(healthResponseSchema.safeParse(sample).success).toBe(true);
  });

  it("rejects liveness response without timestamp", () => {
    const sample = { status: "alive" };
    expect(healthResponseSchema.safeParse(sample).success).toBe(false);
  });

  it("validates readiness response shape when ready", () => {
    const sample = {
      status: "ready",
      checks: { database: true, minio: true, env: true },
      timestamp: new Date().toISOString(),
    };
    expect(readinessResponseSchema.safeParse(sample).success).toBe(true);
  });

  it("validates readiness response shape when unready", () => {
    const sample = {
      status: "unready",
      checks: { database: false, minio: true, env: true },
      timestamp: new Date().toISOString(),
    };
    expect(readinessResponseSchema.safeParse(sample).success).toBe(true);
  });

  it("rejects readiness response with invalid status", () => {
    const sample = {
      status: "partial",
      checks: { database: true, minio: true, env: true },
      timestamp: new Date().toISOString(),
    };
    expect(readinessResponseSchema.safeParse(sample).success).toBe(false);
  });

  it("rejects readiness response without checks", () => {
    const sample = {
      status: "ready",
      timestamp: new Date().toISOString(),
    };
    expect(readinessResponseSchema.safeParse(sample).success).toBe(false);
  });
});
