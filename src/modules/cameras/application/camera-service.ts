import { prisma } from "@/server/db";
export class CameraService {
  list(tenantId: string) {
    return prisma.camera.findMany({
      where: { tenantId },
      include: {
        facility: true,
        activeVersion: true,
        assignments: { include: { zone: true } },
        healthRecords: { orderBy: { assessedAt: "desc" }, take: 1 },
      },
      orderBy: { name: "asc" },
    });
  }
  get(id: string, tenantId: string) {
    return prisma.camera.findFirst({
      where: { id, tenantId },
      include: {
        facility: true,
        activeVersion: true,
        versions: true,
        assignments: { include: { zone: true } },
        healthRecords: { orderBy: { assessedAt: "desc" } },
        credentials: {
          select: {
            id: true,
            credentialType: true,
            status: true,
            createdAt: true,
          },
        },
      },
    });
  }
  async create(input: any, tenantId: string, userId: string) {
    return prisma.$transaction(async (tx) => {
      const producer = await tx.producer.create({
        data: {
          tenantId,
          name: `Camera ${input.name}`,
          producerType: "CAMERA",
          registrations: { create: { status: "ACTIVE" } },
        },
      });
      const c = await tx.camera.create({
        data: {
          tenantId,
          facilityId: input.facilityId,
          code: input.code,
          name: input.name,
          privacyClassification: input.privacyClassification ?? "RESTRICTED",
          producerId: producer.id,
          createdBy: userId,
          versions: {
            create: {
              versionNumber: 1,
              sourceStreamReference: input.sourceStreamReference,
              captureFrequencySeconds: input.captureFrequencySeconds,
              fieldOfViewGeometry: input.fieldOfViewGeometry,
              fieldOfViewType: input.fieldOfViewGeometry?.type,
              clockStatus: input.clockStatus ?? "UNKNOWN",
              lifecycle: "ACTIVE",
              effectiveFrom: new Date(),
            },
          },
        },
      });
      return c;
    });
  }
  async addVersion(cameraId: string, input: any, tenantId: string) {
    const c = await prisma.camera.findFirst({
      where: { id: cameraId, tenantId },
      include: { versions: true },
    });
    if (!c) throw new Error("Camera not found");
    return prisma.cameraVersion.create({
      data: {
        cameraId,
        versionNumber:
          Math.max(0, ...c.versions.map((v) => v.versionNumber)) + 1,
        sourceStreamReference: input.sourceStreamReference,
        captureFrequencySeconds: input.captureFrequencySeconds,
        fieldOfViewGeometry: input.fieldOfViewGeometry,
        fieldOfViewType: input.fieldOfViewGeometry?.type,
        clockStatus: input.clockStatus ?? "UNKNOWN",
        measuredDriftMs: input.measuredDriftMs,
        correctionMethod: input.correctionMethod,
        lifecycle: "DRAFT",
      },
    });
  }
  assign(cameraId: string, input: any) {
    return prisma.cameraZoneAssignment.create({
      data: {
        cameraId,
        cameraVersionId: input.cameraVersionId,
        zoneId: input.zoneId,
        effectiveFrom: new Date(input.effectiveFrom ?? Date.now()),
        coverageFraction: input.coverageFraction,
      },
    });
  }
  health(cameraId: string) {
    return prisma.cameraHealthRecord.findMany({
      where: { cameraId },
      orderBy: { assessedAt: "desc" },
    });
  }
}
export const cameraService = new CameraService();
