import { describe, it, expect } from "vitest";

/**
 * Integration test for outbox atomicity.
 *
 * Requires a running PostgreSQL instance.
 * Run via Docker:
 *   docker compose up -d postgres
 *   docker compose exec app npx vitest run tests/integration/outbox-atomicity.test.ts
 */

const DATABASE_URL = process.env.DATABASE_URL;

describe("Outbox atomicity integration", () => {
  it.skipIf(!DATABASE_URL)(
    "outbox event is created atomically with domain record",
    async () => {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();

      try {
        const testKey = `test.outbox.atom.${Date.now()}`;
        const testEventId = `test-outbox-${Date.now()}`;

        await prisma.$transaction(async (tx) => {
          await tx.systemMetadata.create({
            data: {
              key: testKey,
              value: "outbox-atomicity-test",
            },
          });

          await tx.outboxEvent.create({
            data: {
              id: testEventId,
              eventType: "system.metadata.created",
              eventVersion: 1,
              subject: testKey,
              payload: { key: testKey },
              occurredAt: new Date(),
              status: "pending",
            },
          });
        });

        const event = await prisma.outboxEvent.findUnique({
          where: { id: testEventId },
        });
        expect(event).not.toBeNull();
        expect(event?.status).toBe("pending");
        expect(event?.eventType).toBe("system.metadata.created");

        const meta = await prisma.systemMetadata.findUnique({
          where: { key: testKey },
        });
        expect(meta).not.toBeNull();

        await prisma.outboxEvent.delete({ where: { id: testEventId } });
        await prisma.systemMetadata.delete({ where: { key: testKey } });
      } finally {
        await prisma.$disconnect();
      }
    },
  );

  it.skipIf(!DATABASE_URL)(
    "outbox event is rolled back when domain record fails",
    async () => {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();

      try {
        const testEventId = `test-outbox-rollback-${Date.now()}`;

        await expect(
          prisma.$transaction(async (tx) => {
            await tx.outboxEvent.create({
              data: {
                id: testEventId,
                eventType: "test.event",
                eventVersion: 1,
                subject: "test-rollback",
                payload: { should: "rollback" },
                occurredAt: new Date(),
                status: "pending",
              },
            });

            throw new Error("intentional rollback");
          }),
        ).rejects.toThrow("intentional rollback");

        const event = await prisma.outboxEvent.findUnique({
          where: { id: testEventId },
        });
        expect(event).toBeNull();
      } finally {
        await prisma.$disconnect();
      }
    },
  );
});
