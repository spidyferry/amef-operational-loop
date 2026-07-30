import { describe, it, expect } from "vitest";

/**
 * Integration test for transaction rollback.
 *
 * Requires a running PostgreSQL instance.
 * Run via Docker:
 *   docker compose up -d postgres
 *   docker compose exec app npx vitest run tests/integration/transaction-rollback.test.ts
 */

const DATABASE_URL = process.env.DATABASE_URL;

describe("Transaction rollback integration", () => {
  it.skipIf(!DATABASE_URL)(
    "rolls back all changes when an error occurs mid-transaction",
    async () => {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();

      try {
        const initialCount = await prisma.systemMetadata.count();

        await expect(
          prisma.$transaction(async (tx) => {
            await tx.systemMetadata.create({
              data: {
                id: "test-rollback-1",
                key: "test.rollback.1",
                value: "should-not-persist",
                updatedAt: new Date(),
              },
            });
            throw new Error("intentional rollback");
          }),
        ).rejects.toThrow("intentional rollback");

        const afterCount = await prisma.systemMetadata.count();
        expect(afterCount).toBe(initialCount);

        const found = await prisma.systemMetadata.findUnique({
          where: { key: "test.rollback.1" },
        });
        expect(found).toBeNull();
      } finally {
        await prisma.$disconnect();
      }
    },
  );

  it.skipIf(!DATABASE_URL)(
    "commits all changes when transaction succeeds",
    async () => {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();

      try {
        const initialCount = await prisma.systemMetadata.count();

        await prisma.$transaction(async (tx) => {
          await tx.systemMetadata.create({
            data: {
              id: "test-commit-1",
              key: "test.commit.1",
              value: "should-persist",
              updatedAt: new Date(),
            },
          });
          await tx.systemMetadata.create({
            data: {
              id: "test-commit-2",
              key: "test.commit.2",
              value: "should-also-persist",
              updatedAt: new Date(),
            },
          });
        });

        const afterCount = await prisma.systemMetadata.count();
        expect(afterCount).toBe(initialCount + 2);

        await prisma.systemMetadata.deleteMany({
          where: { id: { in: ["test-commit-1", "test-commit-2"] } },
        });
      } finally {
        await prisma.$disconnect();
      }
    },
  );
});
