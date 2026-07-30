import { Prisma, type PrismaClient } from "@prisma/client";
import { z } from "zod";
import { ZodGeometryEngine } from "@/modules/zones/domain/geometry";

const modeValues = [
  "OPEN",
  "CLOSED",
  "RESTRICTED",
  "MAINTENANCE",
  "UNKNOWN_OPERATIONAL_MODE",
] as const;
const facilityInput = z.object({
  code: z.string().min(2).max(64),
  name: z.string().min(2).max(160),
  description: z.string().max(1000).nullish(),
  timezone: z.string().min(1).default("Asia/Jakarta"),
  address: z.string().max(500).nullish(),
  geographicCentre: z.unknown().nullish(),
});
const zoneVersionInput = z.object({
  name: z.string().min(2),
  code: z.string().min(1),
  description: z.string().nullish(),
  geometry: z.unknown(),
  floorOrLevel: z.string().nullish(),
  accessNotes: z.string().nullish(),
  supportedVehicleClasses: z.array(z.string().min(1)).min(1),
  effectiveFrom: z.coerce.date(),
  effectiveUntil: z.coerce.date().nullish(),
});
const capacityInput = z.object({
  zoneVersionId: z.string().uuid(),
  capacity: z.coerce.number().positive(),
  capacityUnit: z.string().min(1),
  supportedVehicleClasses: z.array(z.string().min(1)).min(1),
  source: z.string().min(1),
  effectiveFrom: z.coerce.date(),
  effectiveUntil: z.coerce.date().nullish(),
});
const modeInput = z.object({
  mode: z.enum(modeValues),
  effectiveFrom: z.coerce.date(),
  effectiveUntil: z.coerce.date().nullish(),
  sourceAuthority: z.string().min(1),
  reasonCode: z.string().min(1),
  notes: z.string().nullish(),
});

export class FacilityZoneManagementService {
  private readonly geometry = new ZodGeometryEngine();
  constructor(private readonly prisma: PrismaClient) {}

  listFacilities(tenantId: string) {
    return this.prisma.facility.findMany({
      where: { tenantId },
      orderBy: { name: "asc" },
      include: { zones: true },
    });
  }
  getFacility(tenantId: string, id: string) {
    return this.prisma.facility.findFirst({
      where: { id, tenantId },
      include: {
        zones: {
          include: {
            zoneVersions: { orderBy: { versionNumber: "desc" }, take: 1 },
            capacityVersions: { orderBy: { versionNumber: "desc" }, take: 1 },
            operationalModes: { orderBy: { effectiveFrom: "desc" }, take: 1 },
          },
        },
      },
    });
  }
  createFacility(tenantId: string, actorId: string, input: unknown) {
    const data = facilityInput.parse(input);
    if (data.geographicCentre) this.geometry.validate(data.geographicCentre);
    return this.prisma.facility.create({
      data: {
        tenantId,
        ...data,
        geographicCentre: data.geographicCentre as
          Prisma.InputJsonValue | undefined,
        createdBy: actorId,
        updatedBy: actorId,
      },
    });
  }
  updateFacility(
    tenantId: string,
    id: string,
    actorId: string,
    input: unknown,
  ) {
    const data = facilityInput.partial().parse(input);
    if (data.geographicCentre) this.geometry.validate(data.geographicCentre);
    return this.prisma.facility.update({
      where: { id, tenantId },
      data: {
        ...data,
        geographicCentre: data.geographicCentre as
          Prisma.InputJsonValue | undefined,
        updatedBy: actorId,
      },
    });
  }
  setFacilityEnabled(
    tenantId: string,
    id: string,
    actorId: string,
    enabled: boolean,
  ) {
    return this.prisma.facility.update({
      where: { id, tenantId },
      data: {
        lifecycleStatus: enabled ? "ACTIVE" : "DISABLED",
        disabledAt: enabled ? null : new Date(),
        updatedBy: actorId,
      },
    });
  }
  listZones(tenantId: string, facilityId: string) {
    return this.prisma.parkingZone.findMany({
      where: { facilityId, facility: { tenantId } },
      include: {
        zoneVersions: { orderBy: { versionNumber: "desc" } },
        capacityVersions: { orderBy: { versionNumber: "desc" } },
        operationalModes: { orderBy: { effectiveFrom: "desc" } },
      },
    });
  }
  async createZone(
    tenantId: string,
    facilityId: string,
    actorId: string,
    input: unknown,
  ) {
    const parsed = z
      .object({
        stableKey: z.string().min(1),
        name: z.string().min(2),
        description: z.string().nullish(),
        initialVersion: zoneVersionInput,
      })
      .parse(input);
    const g = this.geometry.validate(parsed.initialVersion.geometry);
    return this.prisma.$transaction(async (tx) => {
      const facility = await tx.facility.findFirst({
        where: { id: facilityId, tenantId },
      });
      if (!facility) throw new Error("Facility not found");
      const zone = await tx.parkingZone.create({
        data: {
          facilityId,
          stableKey: parsed.stableKey,
          name: parsed.name,
          description: parsed.description,
          createdBy: actorId,
          updatedBy: actorId,
        },
      });
      await tx.zoneVersion.create({
        data: {
          zoneId: zone.id,
          versionNumber: 1,
          ...parsed.initialVersion,
          geometry: g as Prisma.InputJsonValue,
          geometryType: g.type,
          lifecycle: "DRAFT",
          createdBy: actorId,
        },
      });
      return zone;
    });
  }
  getZone(tenantId: string, zoneId: string) {
    return this.prisma.parkingZone.findFirst({
      where: { id: zoneId, facility: { tenantId } },
      include: {
        facility: true,
        zoneVersions: { orderBy: { versionNumber: "desc" } },
        capacityVersions: { orderBy: { versionNumber: "desc" } },
        operationalModes: { orderBy: { effectiveFrom: "desc" } },
      },
    });
  }
  async createZoneVersion(
    tenantId: string,
    zoneId: string,
    actorId: string,
    input: unknown,
  ) {
    const data = zoneVersionInput.parse(input);
    const g = this.geometry.validate(data.geometry);
    const zone = await this.getZone(tenantId, zoneId);
    if (!zone) throw new Error("Zone not found");
    const latest = await this.prisma.zoneVersion.aggregate({
      where: { zoneId },
      _max: { versionNumber: true },
    });
    return this.prisma.zoneVersion.create({
      data: {
        zoneId,
        versionNumber: (latest._max.versionNumber ?? 0) + 1,
        ...data,
        geometry: g as Prisma.InputJsonValue,
        geometryType: g.type,
        lifecycle: "DRAFT",
        createdBy: actorId,
      },
    });
  }
  transitionZoneVersion(
    id: string,
    actorId: string,
    action: "approve" | "activate" | "retire",
  ) {
    const map = {
      approve: "APPROVED",
      activate: "ACTIVE",
      retire: "RETIRED",
    } as const;
    return this.prisma.$transaction(async (tx) => {
      const current = await tx.zoneVersion.findUniqueOrThrow({ where: { id } });
      if (action === "activate")
        await tx.zoneVersion.updateMany({
          where: {
            zoneId: current.zoneId,
            lifecycle: "ACTIVE",
            id: { not: id },
          },
          data: { lifecycle: "SUPERSEDED", effectiveUntil: new Date() },
        });
      return tx.zoneVersion.update({
        where: { id },
        data: {
          lifecycle: map[action],
          approvedAt: action === "approve" ? new Date() : undefined,
          approvedBy: action === "approve" ? actorId : undefined,
          activatedAt: action === "activate" ? new Date() : undefined,
          effectiveFrom: action === "activate" ? new Date() : undefined,
        },
      });
    });
  }
  listCapacityVersions(tenantId: string, zoneId: string) {
    return this.prisma.zoneCapacityVersion.findMany({
      where: { zoneId, zone: { facility: { tenantId } } },
      orderBy: { versionNumber: "desc" },
    });
  }
  async createCapacityVersion(
    tenantId: string,
    zoneId: string,
    actorId: string,
    input: unknown,
  ) {
    const data = capacityInput.parse(input);
    const zone = await this.getZone(tenantId, zoneId);
    if (!zone) throw new Error("Zone not found");
    const latest = await this.prisma.zoneCapacityVersion.aggregate({
      where: { zoneId },
      _max: { versionNumber: true },
    });
    return this.prisma.zoneCapacityVersion.create({
      data: {
        zoneId,
        ...data,
        versionNumber: (latest._max.versionNumber ?? 0) + 1,
        lifecycle: "DRAFT",
        createdBy: actorId,
      },
    });
  }
  transitionCapacity(
    id: string,
    actorId: string,
    action: "approve" | "activate" | "rollback",
  ) {
    const target =
      action === "approve"
        ? "APPROVED"
        : action === "activate"
          ? "ACTIVE"
          : "ROLLED_BACK";
    return this.prisma.$transaction(async (tx) => {
      const current = await tx.zoneCapacityVersion.findUniqueOrThrow({
        where: { id },
      });
      if (action === "activate") {
        const overlap = await tx.zoneCapacityVersion.findFirst({
          where: {
            zoneId: current.zoneId,
            lifecycle: "ACTIVE",
            id: { not: id },
            OR: [
              { effectiveUntil: null },
              { effectiveUntil: { gt: current.effectiveFrom } },
            ],
          },
        });
        if (overlap)
          throw new Error("Active capacity interval overlaps existing version");
        await tx.zoneCapacityVersion.updateMany({
          where: {
            zoneId: current.zoneId,
            lifecycle: "ACTIVE",
            id: { not: id },
          },
          data: { lifecycle: "SUPERSEDED", effectiveUntil: new Date() },
        });
      }
      return tx.zoneCapacityVersion.update({
        where: { id },
        data: {
          lifecycle: target,
          approvedAt: action === "approve" ? new Date() : undefined,
          approvedBy: action === "approve" ? actorId : undefined,
          activatedAt: action === "activate" ? new Date() : undefined,
        },
      });
    });
  }
  listOperationalModes(tenantId: string, zoneId: string) {
    return this.prisma.operationalModeRecord.findMany({
      where: { zoneId, zone: { facility: { tenantId } } },
      orderBy: { effectiveFrom: "desc" },
    });
  }
  async createOperationalMode(
    tenantId: string,
    zoneId: string,
    actorId: string,
    input: unknown,
  ) {
    const data = modeInput.parse(input);
    const zone = await this.getZone(tenantId, zoneId);
    if (!zone) throw new Error("Zone not found");
    return this.prisma.operationalModeRecord.create({
      data: {
        zoneId,
        ...data,
        lifecycle: data.effectiveFrom <= new Date() ? "ACTIVE" : "SCHEDULED",
        createdBy: actorId,
        activatedAt: data.effectiveFrom <= new Date() ? new Date() : null,
      },
    });
  }
}
