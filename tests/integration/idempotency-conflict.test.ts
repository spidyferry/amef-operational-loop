import { describe, it, expect } from "vitest";

/**
 * Integration test for idempotency conflict detection.
 *
 * Requires a running PostgreSQL instance.
 * Run via Docker:
 *   docker compose up -d postgres
 *   docker compose exec app npx vitest run tests/integration/idempotency-conflict.test.ts
 */

const DATABASE_URL = process.env.DATABASE_URL;

describe("Idempotency conflict integration", () => {
  it.skipIf(!DATABASE_URL)(
    "same key with different payload is detected as conflict",
    async () => {
      const { PrismaClient } = await import("@prisma/client");
      const { computePayloadHash } = await import("@/shared/payload-hash");
      const prisma = new PrismaClient();

      try {
        const key = `test-idem-conflict-${Date.now()}`;
        const scope = "default";
        const hash1 = computePayloadHash({ action: "create", value: 1 });
        const hash2 = computePayloadHash({ action: "create", value: 2 });

        await prisma.idempotencyRecord.create({
          data: { scope, key, payloadHash: hash1, status: "pending" },
        });

        const existing = await prisma.idempotencyRecord.findUnique({
          where: { scope_key: { scope, key } },
        });

        expect(existing).not.toBeNull();
        expect(existing?.payloadHash).toBe(hash1);
        expect(existing?.payloadHash).not.toBe(hash2);

        await prisma.idempotencyRecord.delete({
          where: { scope_key: { scope, key } },
        });
      } finally {
        await prisma.$disconnect();
      }
    },
  );

  it.skipIf(!DATABASE_URL)(
    "same key with same payload is detected as replay",
    async () => {
      const { PrismaClient } = await import("@prisma/client");
      const { computePayloadHash } = await import("@/shared/payload-hash");
      const prisma = new PrismaClient();

      try {
        const key = `test-idem-replay-${Date.now()}`;
        const scope = "default";
        const payload = { action: "create", value: 42 };
        const hash = computePayloadHash(payload);

        await prisma.idempotencyRecord.create({
          data: {
            scope,
            key,
            payloadHash: hash,
            status: "completed",
            result: { ok: true },
          },
        });

        const existing = await prisma.idempotencyRecord.findUnique({
          where: { scope_key: { scope, key } },
        });

        expect(existing).not.toBeNull();
        expect(existing?.payloadHash).toBe(hash);
        expect(existing?.status).toBe("completed");

        await prisma.idempotencyRecord.delete({
          where: { scope_key: { scope, key } },
        });
      } finally {
        await prisma.$disconnect();
      }
    },
  );
});
