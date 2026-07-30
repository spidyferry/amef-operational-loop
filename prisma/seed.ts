import { Prisma, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const CANDIDATE_STATE_CONFIG = [
  {
    key: "candidate_state.s1",
    description: "Candidate State S1: low occupancy",
    dataType: "object",
    value: {
      state: "S1",
      lowerBound: 0,
      lowerInclusive: true,
      upperBound: 0.3,
      upperInclusive: true,
    },
  },
  {
    key: "candidate_state.s2",
    description: "Candidate State S2: moderate occupancy",
    dataType: "object",
    value: {
      state: "S2",
      lowerBound: 0.3,
      lowerInclusive: false,
      upperBound: 0.85,
      upperInclusive: true,
    },
  },
  {
    key: "candidate_state.s3",
    description: "Candidate State S3: high occupancy",
    dataType: "object",
    value: {
      state: "S3",
      lowerBound: 0.85,
      lowerInclusive: false,
      upperBound: 1.0,
      upperInclusive: false,
    },
  },
  {
    key: "candidate_state.s4",
    description: "Candidate State S4: full or over capacity",
    dataType: "object",
    value: {
      state: "S4",
      lowerBound: 1.0,
      lowerInclusive: true,
      upperBound: null,
      upperInclusive: false,
    },
  },
];

const OTHER_CONFIG = [
  {
    key: "operational.window_seconds",
    description: "Operational window in seconds for staleness checking",
    dataType: "number",
    value: 60,
  },
  {
    key: "operational.cadence_seconds",
    description: "Operational cadence in seconds for reasoning episodes",
    dataType: "number",
    value: 60,
  },
  {
    key: "freshness.very_fresh_boundary_seconds",
    description:
      "Very Fresh boundary in seconds — observations younger than this are very fresh",
    dataType: "number",
    value: 10,
  },
  {
    key: "entropy.high_entropy_threshold",
    description: "High Entropy threshold for evaluation",
    dataType: "number",
    value: 0.7,
  },
  {
    key: "sufficiency.policy",
    description:
      "Initial AMEF evidential sufficiency and single-source fallback policy",
    dataType: "object",
    value: {
      totalEffectiveContribution: 0.7,
      minimumInformationGroups: 2,
      topStateSupport: 0.55,
      supportMargin: 0.15,
      normalizedEntropyExclusiveUpper: 0.7,
      minimumZoneCoverage: 0.8,
      singleSource: {
        enabled: true,
        crowdOnlyEnabled: false,
        approvedSourceClasses: [
          "CAMERA",
          "MODEL_DEPLOYMENT",
          "PARKING_OFFICER",
        ],
        maxAgeSeconds: 10,
        minimumContextualReliability: 0.8,
        minimumTopStateSupport: 0.8,
        maximumEntropy: 0.4,
      },
    },
  },
];

const ZONES = [
  {
    stableKey: "gedung-a-zona-1",
    name: "Gedung A — Zona 1",
    capacity: 100,
    description: "Ground floor zone",
  },
  {
    stableKey: "gedung-a-zona-2",
    name: "Gedung A — Zona 2",
    capacity: 80,
    description: "Second floor zone",
  },
  {
    stableKey: "gedung-a-zona-3",
    name: "Gedung A — Zona 3",
    capacity: 50,
    description: "Third floor zone",
  },
];

async function upsertSystemMetadata(key: string, value: string) {
  return prisma.systemMetadata.upsert({
    where: { key },
    create: { key, value },
    update: { value },
  });
}

async function upsertConfigurationItem(
  key: string,
  description: string,
  dataType: string,
) {
  return prisma.configurationItem.upsert({
    where: { key },
    create: { key, description, dataType },
    update: { description, dataType },
  });
}

function canonicalizeJson(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(canonicalizeJson);
  }

  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, nestedValue]) => [
          key,
          canonicalizeJson(nestedValue),
        ]),
    );
  }

  return value;
}

function jsonValuesEqual(
  left: unknown,
  right: unknown,
): boolean {
  return (
    JSON.stringify(canonicalizeJson(left)) ===
    JSON.stringify(canonicalizeJson(right))
  );
}

async function upsertConfigurationVersion(
  itemId: string,
  value: unknown,
  scopeType: string = "global",
) {
  const maximumAttempts = 5;

  for (
    let attempt = 1;
    attempt <= maximumAttempts;
    attempt += 1
  ) {
    const existing =
      await prisma.configurationVersion.findFirst({
        where: {
          itemId,
          scopeType,
          scopeId: null,
        },
        orderBy: {
          versionNumber: "desc",
        },
      });

    if (
      existing &&
      jsonValuesEqual(existing.value, value)
    ) {
      return existing;
    }

    /*
     * versionNumber is unique per ConfigurationItem,
     * not per scope. Therefore, calculate the maximum
     * across every scope belonging to this item.
     */
    const maximumVersion =
      await prisma.configurationVersion.aggregate({
        where: {
          itemId,
        },
        _max: {
          versionNumber: true,
        },
      });

    const nextVersionNumber =
      (maximumVersion._max.versionNumber ?? 0) + 1;

    try {
      return await prisma.configurationVersion.create({
        data: {
          itemId,
          versionNumber: nextVersionNumber,
          value: value as Prisma.InputJsonValue,
          status: "ACTIVE",
          scopeType,
          scopeId: null,
          effectiveFrom: new Date(),
        },
      });
    } catch (error) {
      const isVersionConflict =
        error instanceof
          Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002";

      if (
        isVersionConflict &&
        attempt < maximumAttempts
      ) {
        continue;
      }

      throw error;
    }
  }

  throw new Error(
    `Unable to create ConfigurationVersion for item ${itemId} ` +
      `after ${maximumAttempts} attempts.`,
  );
}

export async function seed() {
  // System metadata
  await upsertSystemMetadata("system.initialized", new Date().toISOString());
  await upsertSystemMetadata("system.version", "0.1.0");
  await upsertSystemMetadata("system.schema_version", "20260726000000");

  // Demo tenant
  const tenant = await prisma.tenant.upsert({
    where: { slug: "demo" },
    create: { name: "ParkEase Demo Tenant", slug: "demo", status: "active" },
    update: { name: "ParkEase Demo Tenant", status: "active" },
  });

  // Demo facility
  const facility = await prisma.facility.findFirst({
    where: { tenantId: tenant.id, name: "ParkEase Demo Facility" },
  });

  let facilityId: string;
  if (!facility) {
    const created = await prisma.facility.create({
      data: {
        tenantId: tenant.id,
        code: "DEMO-FACILITY",
        name: "ParkEase Demo Facility",
        description:
          "Demo parking facility for ParkEase AMEF reference implementation",
      },
    });
    facilityId = created.id;
  } else {
    facilityId = facility.id;
  }

  // Zones with versions, capacity versions, and operational mode
  for (const zoneData of ZONES) {
    const zone = await prisma.parkingZone.findUnique({
      where: {
        facilityId_stableKey: { facilityId, stableKey: zoneData.stableKey },
      },
    });

    let zoneId: string;
    if (!zone) {
      const created = await prisma.parkingZone.create({
        data: {
          facilityId,
          stableKey: zoneData.stableKey,
          name: zoneData.name,
          description: zoneData.description,
        },
      });
      zoneId = created.id;
    } else {
      zoneId = zone.id;
    }

    // Zone version
    const existingZoneVersion = await prisma.zoneVersion.findFirst({
      where: { zoneId, versionNumber: 1 },
    });

    if (!existingZoneVersion) {
      const zoneVersion = await prisma.zoneVersion.create({
        data: {
          zoneId,
          versionNumber: 1,
          name: zoneData.name,
          code: zoneData.stableKey.toUpperCase(),
          description: zoneData.description,
          geometry: { type: "Point", coordinates: [0, 0] },
          geometryType: "Point",
          supportedVehicleClasses: ["CAR"],
          lifecycle: "ACTIVE",
          approvedAt: new Date(),
          activatedAt: new Date(),
          effectiveFrom: new Date(),
        },
      });

      // Capacity version
      await prisma.zoneCapacityVersion.create({
        data: {
          zoneId,
          zoneVersionId: zoneVersion.id,
          versionNumber: 1,
          capacity: zoneData.capacity,
          capacityUnit: "SLOT",
          supportedVehicleClasses: ["CAR"],
          source: "INITIAL_SEED",
          lifecycle: "ACTIVE",
          approvedAt: new Date(),
          effectiveFrom: new Date(),
          activatedAt: new Date(),
        },
      });
    }

    // Operational mode OPEN
    const existingMode = await prisma.operationalModeRecord.findFirst({
      where: { zoneId, mode: "OPEN", effectiveUntil: null },
    });

    if (!existingMode) {
      await prisma.operationalModeRecord.create({
        data: {
          zoneId,
          mode: "OPEN",
          lifecycle: "ACTIVE",
          sourceAuthority: "SYSTEM_IMPORT",
          reasonCode: "INITIAL_STATE",
          approvedAt: new Date(),
          activatedAt: new Date(),
          effectiveFrom: new Date(),
        },
      });
    }
  }

  // Configuration: candidate state boundaries
  for (const config of CANDIDATE_STATE_CONFIG) {
    const item = await upsertConfigurationItem(
      config.key,
      config.description,
      config.dataType,
    );
    await upsertConfigurationVersion(item.id, config.value);
  }

  // Configuration: operational parameters
  for (const config of OTHER_CONFIG) {
    const item = await upsertConfigurationItem(
      config.key,
      config.description,
      config.dataType,
    );
    await upsertConfigurationVersion(item.id, config.value);
  }

  // Migration markers
  await prisma.migrationMarker.upsert({
    where: { name: "20260726000000_domain_foundation" },
    create: { name: "20260726000000_domain_foundation" },
    update: {},
  });
  await prisma.migrationMarker.upsert({
    where: { name: "20260727000000_auth_rbac" },
    create: { name: "20260727000000_auth_rbac" },
    update: {},
  });

  // --- Auth: roles, permissions, demo users ---
  const { hashPassword } =
    await import("../src/modules/identity/application/password");
  const { ALL_ROLES, ALL_PERMISSIONS, ROLE_PERMISSIONS } =
    await import("../src/modules/identity/domain/permissions");

  // Create permissions
  for (const permName of ALL_PERMISSIONS) {
    await prisma.permission.upsert({
      where: { name: permName },
      create: { name: permName, description: permName },
      update: { description: permName },
    });
  }

  // Create roles and role-permission mappings
  for (const roleName of ALL_ROLES) {
    const role = await prisma.role.upsert({
      where: { name: roleName },
      create: { name: roleName, description: `Role: ${roleName}` },
      update: { description: `Role: ${roleName}` },
    });

    const perms = ROLE_PERMISSIONS[roleName] ?? [];
    for (const permName of perms) {
      const perm = await prisma.permission.findUnique({
        where: { name: permName },
      });
      if (perm) {
        await prisma.rolePermission.upsert({
          where: {
            roleId_permissionId: { roleId: role.id, permissionId: perm.id },
          },
          create: { roleId: role.id, permissionId: perm.id },
          update: {},
        });
      }
    }
  }

  // Demo users
  const demoUsers = [
    {
      email: process.env.SEED_ADMIN_EMAIL ?? "admin@parkease.local",
      password: process.env.SEED_ADMIN_PASSWORD ?? "changeme",
      displayName: "Demo Administrator",
      role: "ADMINISTRATOR",
    },
    {
      email: process.env.SEED_CONTRIBUTOR_EMAIL ?? "contributor@parkease.local",
      password: process.env.SEED_CONTRIBUTOR_PASSWORD ?? "changeme",
      displayName: "Demo Contributor",
      role: "CONTRIBUTOR",
    },
    {
      email: process.env.SEED_OFFICER_EMAIL ?? "officer@parkease.local",
      password: process.env.SEED_OFFICER_PASSWORD ?? "changeme",
      displayName: "Demo Officer",
      role: "PARKING_OFFICER",
    },
    {
      email: process.env.SEED_RESEARCHER_EMAIL ?? "researcher@parkease.local",
      password: process.env.SEED_RESEARCHER_PASSWORD ?? "changeme",
      displayName: "Demo Researcher",
      role: "RESEARCHER",
    },
    {
      email: process.env.SEED_CONFORMANCE_EMAIL ?? "conformance@parkease.local",
      password: process.env.SEED_CONFORMANCE_PASSWORD ?? "changeme",
      displayName: "Demo Conformance Assessor",
      role: "CONFORMANCE_ASSESSOR",
    },
  ];

  for (const userData of demoUsers) {
    const passwordHash = await hashPassword(userData.password);

    const user = await prisma.user.upsert({
      where: {
        tenantId_email: {
          tenantId: tenant.id,
          email: userData.email.toLowerCase().trim(),
        },
      },
      create: {
        tenantId: tenant.id,
        email: userData.email.toLowerCase().trim(),
        displayName: userData.displayName,
        passwordHash,
        status: "active",
        disabledAt: null,
      },
      update: {
        displayName: userData.displayName,
        passwordHash,
        status: "active",
        disabledAt: null,
      },
    });

    const role = await prisma.role.findUnique({
      where: {
        name: userData.role,
      },
    });

    if (!role) {
      throw new Error(`Role not found: ${userData.role}`);
    }

    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: user.id,
          roleId: role.id,
        },
      },
      create: {
        userId: user.id,
        roleId: role.id,
      },
      update: {},
    });

    console.log(`Seeded user: ${user.email} (${userData.role})`);
  }

  // Service actor foundation
  const existingService = await prisma.serviceActor.findFirst({
    where: { name: "parkease-system" },
  });
  if (!existingService) {
    await prisma.serviceActor.create({
      data: {
        name: "parkease-system",
        status: "active",
        scopes: ["learning.execute", "observation.read.all"],
      },
    });
  }

  console.log(
    "Seed complete: tenant, facility, 3 zones, capacity versions, operational modes, configuration, roles, permissions, demo users, service actor",
  );
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

async function main() {
  await seed();
}
