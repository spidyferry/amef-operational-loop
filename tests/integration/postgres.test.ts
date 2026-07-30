import { describe, it, expect } from "vitest";

/**
 * Integration test for PostgreSQL connectivity.
 *
 * This test requires a running PostgreSQL instance.
 * Run via Docker:
 *   docker compose up -d postgres
 *   docker compose exec app npx vitest run --dir tests/integration
 *
 * Or locally with DATABASE_URL set in .env
 */

const DATABASE_URL = process.env.DATABASE_URL;

describe("PostgreSQL integration", () => {
  it.skipIf(!DATABASE_URL)(
    "can connect to PostgreSQL and run SELECT 1",
    async () => {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
      try {
        const result = await prisma.$queryRaw`SELECT 1 as value`;
        const row = result as Array<{ value: number }>;
        expect(row[0]?.value).toBe(1);
      } finally {
        await prisma.$disconnect();
      }
    },
  );

  it.skipIf(!DATABASE_URL)("can query SystemMetadata table", async () => {
    const { PrismaClient } = await import("@prisma/client");
    const prisma = new PrismaClient();
    try {
      const records = await prisma.systemMetadata.findMany();
      expect(Array.isArray(records)).toBe(true);
    } finally {
      await prisma.$disconnect();
    }
  });
});
