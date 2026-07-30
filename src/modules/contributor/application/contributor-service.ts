import { PrismaClient } from "@prisma/client";
import { geofenceInputSchema, classifyGeofence } from "../domain/geofence";

export class ContributorService {
  constructor(private readonly prisma: PrismaClient) {}

  async listFacilities(tenantId: string) {
    return this.prisma.facility.findMany({
      where: { tenantId, lifecycleStatus: "ACTIVE" },
      select: {
        id: true,
        code: true,
        name: true,
        description: true,
        timezone: true,
        geographicCentre: true,
        _count: { select: { zones: true } },
      },
      orderBy: { name: "asc" },
    });
  }

  async listZones(tenantId: string, facilityId: string) {
    return this.prisma.parkingZone.findMany({
      where: { facilityId, facility: { tenantId }, lifecycleStatus: "ACTIVE" },
      select: {
        id: true,
        stableKey: true,
        name: true,
        description: true,
        zoneVersions: {
          where: { lifecycle: "ACTIVE" },
          orderBy: { versionNumber: "desc" },
          take: 1,
          select: {
            id: true,
            name: true,
            geometry: true,
            geometryType: true,
            floorOrLevel: true,
          },
        },
        capacityVersions: {
          where: { lifecycle: "ACTIVE" },
          orderBy: { versionNumber: "desc" },
          take: 1,
          select: { capacity: true, capacityUnit: true },
        },
      },
      orderBy: { name: "asc" },
    });
  }

  async activeCrowdProducer(tenantId: string) {
    const row = await this.prisma.producer.findFirst({
      where: {
        tenantId,
        producerType: "HUMAN_CROWD",
        registrations: { some: { status: "ACTIVE" } },
      },
      include: { registrations: { where: { status: "ACTIVE" }, take: 1 } },
    });
    if (!row || !row.registrations[0])
      throw new Error(
        "No active HUMAN_CROWD producer registration is configured",
      );
    return {
      producerId: row.id,
      producerRegistrationId: row.registrations[0].id,
    };
  }

  async assessGeofence(
    raw: unknown,
    context: { tenantId: string; actorUserId: string },
  ) {
    const input = geofenceInputSchema.parse(raw);
    const zones = await this.prisma.parkingZone.findMany({
      where: {
        facilityId: input.facilityId,
        facility: { tenantId: context.tenantId },
        ...(input.zoneId ? { id: input.zoneId } : {}),
      },
      include: {
        zoneVersions: {
          where: { lifecycle: "ACTIVE" },
          orderBy: { versionNumber: "desc" },
          take: 1,
        },
      },
    });
    if (!zones.length) throw new Error("Facility or Zone not found");
    const assessment = classifyGeofence(
      input,
      zones.flatMap((z) => z.zoneVersions.map((v) => v.geometry)),
    );
    const row = await this.prisma.contributorGeofenceAssessment.create({
      data: {
        tenantId: context.tenantId,
        actorUserId: context.actorUserId,
        facilityId: input.facilityId,
        zoneId: input.zoneId,
        result: assessment.result,
        associationMethod: input.manualSelection
          ? "MANUAL_SELECTION"
          : "BROWSER_GEOLOCATION",
        accuracyMeters: input.accuracyMeters,
        permissionState: input.permissionState,
        precisionClass:
          input.accuracyMeters === undefined
            ? "UNKNOWN"
            : input.accuracyMeters <= 25
              ? "HIGH"
              : input.accuracyMeters <= 100
                ? "MEDIUM"
                : "LOW",
        evaluatedAt: new Date(input.evaluatedAt),
        coordinatesRetained: false,
        limitationCodes: assessment.limitations,
      },
    });
    await this.prisma.auditEvent.create({
      data: {
        tenantId: context.tenantId,
        actorId: context.actorUserId,
        actorType: "USER",
        action: "CONTRIBUTOR_GEOFENCE_ASSESSED",
        resourceType: "ContributorGeofenceAssessment",
        resourceId: row.id,
        details: { result: row.result, coordinatesRetained: false },
        occurredAt: new Date(),
      },
    });
    return {
      id: row.id,
      result: row.result,
      associationMethod: row.associationMethod,
      accuracyMeters: row.accuracyMeters,
      precisionClass: row.precisionClass,
      evaluatedAt: row.evaluatedAt,
      limitations: row.limitationCodes,
      coordinatesRetained: false,
    };
  }
}
