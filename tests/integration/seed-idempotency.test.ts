import { describe, it, expect } from "vitest";

/**
 * Integration test for seed idempotency.
 *
 * Requires a running PostgreSQL instance with migrations applied.
 * Run via Docker:
 *   docker compose up -d postgres
 *   docker compose exec app npx prisma migrate deploy
 *   docker compose exec app npx vitest run tests/integration/seed-idempotency.test.ts
 */

const DATABASE_URL = process.env.DATABASE_URL;

describe("Seed idempotency integration", () => {
  it.skipIf(!DATABASE_URL)(
    "running seed twice does not create duplicate data",
    async () => {
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();

      try {
        // Count before
        const tenantsBefore = await prisma.tenant.count({
          where: { slug: "demo" },
        });
        const facilitiesBefore = await prisma.facility.count({
          where: { name: "ParkEase Demo Facility" },
        });
        const zonesBefore = await prisma.parkingZone.count({
          where: { stableKey: { startsWith: "gedung-a-zona-" } },
        });
        const configItemsBefore = await prisma.configurationItem.count({
          where: { key: { startsWith: "candidate_state." } },
        });

        // Run seed (import and call seed function)
        const { seed } = await import("../../prisma/seed");
        await seed();

        // Count after
        const tenantsAfter = await prisma.tenant.count({
          where: { slug: "demo" },
        });
        const facilitiesAfter = await prisma.facility.count({
          where: { name: "ParkEase Demo Facility" },
        });
        const zonesAfter = await prisma.parkingZone.count({
          where: { stableKey: { startsWith: "gedung-a-zona-" } },
        });
        const configItemsAfter = await prisma.configurationItem.count({
          where: { key: { startsWith: "candidate_state." } },
        });

        expect(tenantsAfter).toBe(tenantsBefore);
        expect(facilitiesAfter).toBe(facilitiesBefore);
        expect(zonesAfter).toBe(zonesBefore);
        expect(configItemsAfter).toBe(configItemsBefore);

        // Verify exactly 3 zones
        expect(zonesAfter).toBe(3);

        // Verify exactly 4 candidate state config items
        expect(configItemsAfter).toBe(4);
      } finally {
        await prisma.$disconnect();
      }
    },
  );
});
