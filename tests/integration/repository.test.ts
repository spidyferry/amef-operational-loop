import { describe, it, expect } from "vitest";

/**
 * Integration test for repository layer.
 *
 * Requires a running PostgreSQL instance with seed data.
 * Run via Docker:
 *   docker compose up -d postgres
 *   docker compose exec app npx prisma migrate deploy
 *   docker compose exec app npx tsx prisma/seed.ts
 *   docker compose exec app npx vitest run tests/integration/repository.test.ts
 */

const DATABASE_URL = process.env.DATABASE_URL;

describe("Repository integration tests", () => {
  it.skipIf(!DATABASE_URL)(
    "tenant repository finds demo tenant by slug",
    async () => {
      const { PrismaClient } = await import("@prisma/client");
      const { PrismaTenantRepository } = await import("@/modules/tenancy");
      const prisma = new PrismaClient();

      try {
        const repo = new PrismaTenantRepository(prisma);
        const tenant = await repo.findBySlug("demo");
        expect(tenant).not.toBeNull();
        expect(tenant?.name).toBe("ParkEase Demo Tenant");
        expect(tenant?.status).toBe("active");
      } finally {
        await prisma.$disconnect();
      }
    },
  );

  it.skipIf(!DATABASE_URL)("facility repository lists facilities", async () => {
    const { PrismaClient } = await import("@prisma/client");
    const { PrismaFacilityRepository } = await import("@/modules/facilities");
    const prisma = new PrismaClient();

    try {
      const repo = new PrismaFacilityRepository(prisma);
      const facilities = await repo.list();
      expect(facilities.length).toBeGreaterThanOrEqual(1);
      const demo = facilities.find((f) => f.name === "ParkEase Demo Facility");
      expect(demo).toBeDefined();
    } finally {
      await prisma.$disconnect();
    }
  });

  it.skipIf(!DATABASE_URL)(
    "zone repository finds zones by facility",
    async () => {
      const { PrismaClient } = await import("@prisma/client");
      const { PrismaFacilityRepository } = await import("@/modules/facilities");
      const { PrismaZoneRepository } = await import("@/modules/zones");
      const prisma = new PrismaClient();

      try {
        const facilityRepo = new PrismaFacilityRepository(prisma);
        const zoneRepo = new PrismaZoneRepository(prisma);
        const facilities = await facilityRepo.list();
        const demo = facilities.find(
          (f) => f.name === "ParkEase Demo Facility",
        );
        if (!demo) throw new Error("Demo facility not found");

        const zones = await zoneRepo.listByFacility(demo.id);
        expect(zones).toHaveLength(3);
        expect(zones.map((z) => z.stableKey).sort()).toEqual([
          "gedung-a-zona-1",
          "gedung-a-zona-2",
          "gedung-a-zona-3",
        ]);
      } finally {
        await prisma.$disconnect();
      }
    },
  );

  it.skipIf(!DATABASE_URL)(
    "configuration repository finds candidate state items",
    async () => {
      const { PrismaClient } = await import("@prisma/client");
      const { PrismaConfigurationRepository } =
        await import("@/modules/configuration");
      const prisma = new PrismaClient();

      try {
        const repo = new PrismaConfigurationRepository(prisma);
        const items = await repo.listItems();
        const stateItems = items.filter((i) =>
          i.key.startsWith("candidate_state."),
        );
        expect(stateItems).toHaveLength(4);

        // Verify no S5
        for (const item of stateItems) {
          expect(item.key).not.toContain("s5");
        }

        // Verify active version exists for S1
        const s1Active =
          await repo.findActiveVersionByKey("candidate_state.s1");
        expect(s1Active).not.toBeNull();
        expect(s1Active?.status).toBe("ACTIVE");
      } finally {
        await prisma.$disconnect();
      }
    },
  );
});
