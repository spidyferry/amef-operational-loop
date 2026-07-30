import { describe, it, expect } from "vitest";

/**
 * Integration test for admin read API endpoints.
 *
 * Requires the app to be running.
 * Run via Docker:
 *   docker compose up -d app
 *   docker compose exec app npx vitest run tests/integration/admin-api.test.ts
 */

const APP_URL = process.env.APP_URL || "http://localhost:3000";

async function fetchJson(
  path: string,
): Promise<{ status: number; body: unknown }> {
  const res = await fetch(`${APP_URL}${path}`);
  const body = await res.json();
  return { status: res.status, body };
}

describe("Admin read API integration", () => {
  it("GET /api/admin/tenants returns tenant list", async () => {
    const { status, body } = await fetchJson("/api/admin/tenants");
    expect(status).toBe(200);
    const data = body as { tenants: Array<{ slug: string }> };
    expect(data.tenants).toBeDefined();
    expect(Array.isArray(data.tenants)).toBe(true);
    expect(data.tenants.some((t) => t.slug === "demo")).toBe(true);
  });

  it("GET /api/admin/facilities returns facility list", async () => {
    const { status, body } = await fetchJson("/api/admin/facilities");
    expect(status).toBe(200);
    const data = body as { facilities: Array<{ name: string }> };
    expect(data.facilities).toBeDefined();
    expect(
      data.facilities.some((f) => f.name === "ParkEase Demo Facility"),
    ).toBe(true);
  });

  it("GET /api/admin/configuration returns configuration items", async () => {
    const { status, body } = await fetchJson("/api/admin/configuration");
    expect(status).toBe(200);
    const data = body as { configuration: Array<{ key: string }> };
    expect(data.configuration).toBeDefined();
    const keys = data.configuration.map((c) => c.key);
    expect(keys).toContain("candidate_state.s1");
    expect(keys).toContain("candidate_state.s2");
    expect(keys).toContain("candidate_state.s3");
    expect(keys).toContain("candidate_state.s4");
    expect(keys).not.toContain("candidate_state.s5");
  });

  it("GET /api/admin/producers returns producer list", async () => {
    const { status, body } = await fetchJson("/api/admin/producers");
    expect(status).toBe(200);
    const data = body as { producers: unknown[] };
    expect(data.producers).toBeDefined();
    expect(Array.isArray(data.producers)).toBe(true);
  });
});
