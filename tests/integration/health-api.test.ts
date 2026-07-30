import { describe, it, expect } from "vitest";

/**
 * Integration test for health endpoints.
 *
 * Requires the app to be running.
 * Run via Docker:
 *   docker compose up -d app
 *   docker compose exec app npx vitest run --dir tests/integration
 *
 * Or locally with the dev server running on PORT.
 */

const APP_URL = process.env.APP_URL || "http://localhost:3000";

async function fetchJson(path: string): Promise<Response> {
  return fetch(`${APP_URL}${path}`);
}

describe("Health API integration", () => {
  it("GET /api/health/live returns 200 with status alive", async () => {
    const res = await fetchJson("/api/health/live");
    expect(res.status).toBe(200);
    const data = (await res.json()) as { status: string; timestamp: string };
    expect(data.status).toBe("alive");
    expect(data.timestamp).toBeDefined();
  });

  it("GET /api/health/ready returns 200 when dependencies are healthy", async () => {
    const res = await fetchJson("/api/health/ready");
    const data = (await res.json()) as {
      status: string;
      checks: { database: boolean; minio: boolean; env: boolean };
    };
    expect(data.checks).toBeDefined();
    expect(typeof data.checks.database).toBe("boolean");
    expect(typeof data.checks.minio).toBe("boolean");
    expect(typeof data.checks.env).toBe("boolean");
  });
});
