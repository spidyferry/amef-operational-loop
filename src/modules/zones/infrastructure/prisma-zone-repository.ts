import type { PrismaClient } from "@prisma/client";
import type {
  ZoneRepository,
  ZoneVersionRepository,
  ZoneCapacityRepository,
  OperationalModeRepository,
  ZoneRecord,
  ZoneVersionRecord,
  ZoneCapacityVersionRecord,
  OperationalModeRecordData,
} from "../domain";

export class PrismaZoneRepository implements ZoneRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<ZoneRecord | null> {
    const row = await this.prisma.parkingZone.findUnique({ where: { id } });
    return row ? this.toRecord(row) : null;
  }

  async listByFacility(facilityId: string): Promise<ZoneRecord[]> {
    const rows = await this.prisma.parkingZone.findMany({
      where: { facilityId },
      orderBy: { name: "asc" },
    });
    return rows.map((r) => this.toRecord(r));
  }

  private toRecord(row: {
    id: string;
    facilityId: string;
    stableKey: string;
    name: string;
    description: string | null;
    createdAt: Date;
    updatedAt: Date;
  }): ZoneRecord {
    return {
      id: row.id,
      facilityId: row.facilityId,
      stableKey: row.stableKey,
      name: row.name,
      description: row.description,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}

export class PrismaZoneVersionRepository implements ZoneVersionRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findLatestByZone(zoneId: string): Promise<ZoneVersionRecord | null> {
    const row = await this.prisma.zoneVersion.findFirst({
      where: { zoneId },
      orderBy: { versionNumber: "desc" },
    });
    return row ? this.toRecord(row) : null;
  }

  async findByZone(zoneId: string): Promise<ZoneVersionRecord[]> {
    const rows = await this.prisma.zoneVersion.findMany({
      where: { zoneId },
      orderBy: { versionNumber: "asc" },
    });
    return rows.map((r) => this.toRecord(r));
  }

  private toRecord(row: {
    id: string;
    zoneId: string;
    versionNumber: number;
    name: string;
    geometry: unknown;
    code: string;
    description: string | null;
    geometryType: string;
    floorOrLevel: string | null;
    accessNotes: string | null;
    supportedVehicleClasses: string[];
    lifecycle: string;
    effectiveFrom: Date;
    effectiveUntil: Date | null;
    recordedAt: Date;
    createdAt: Date;
  }): ZoneVersionRecord {
    return {
      id: row.id,
      zoneId: row.zoneId,
      versionNumber: row.versionNumber,
      name: row.name,
      geometry: row.geometry,
      metadata: {
        code: row.code,
        description: row.description,
        geometryType: row.geometryType,
        floorOrLevel: row.floorOrLevel,
        accessNotes: row.accessNotes,
        supportedVehicleClasses: row.supportedVehicleClasses,
        lifecycle: row.lifecycle,
      },
      effectiveFrom: row.effectiveFrom.toISOString(),
      effectiveUntil: row.effectiveUntil?.toISOString() ?? null,
      recordedAt: row.recordedAt.toISOString(),
      createdAt: row.createdAt.toISOString(),
    };
  }
}

export class PrismaZoneCapacityRepository implements ZoneCapacityRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findActiveByZoneVersion(
    zoneVersionId: string,
  ): Promise<ZoneCapacityVersionRecord | null> {
    const row = await this.prisma.zoneCapacityVersion.findFirst({
      where: { zoneVersionId, lifecycle: "ACTIVE" },
      orderBy: { versionNumber: "desc" },
    });
    return row ? this.toRecord(row) : null;
  }

  async findByZoneVersion(
    zoneVersionId: string,
  ): Promise<ZoneCapacityVersionRecord[]> {
    const rows = await this.prisma.zoneCapacityVersion.findMany({
      where: { zoneVersionId },
      orderBy: { versionNumber: "asc" },
    });
    return rows.map((r) => this.toRecord(r));
  }

  private toRecord(row: {
    id: string;
    zoneVersionId: string;
    versionNumber: number;
    capacity: { toNumber(): number } | number;
    capacityUnit: string;
    lifecycle: string;
    effectiveFrom: Date;
    effectiveUntil: Date | null;
    recordedAt: Date;
    activatedAt: Date | null;
    createdAt: Date;
  }): ZoneCapacityVersionRecord {
    return {
      id: row.id,
      zoneVersionId: row.zoneVersionId,
      versionNumber: row.versionNumber,
      capacity: Number(row.capacity),
      capacityUnit: row.capacityUnit,
      status: row.lifecycle,
      effectiveFrom: row.effectiveFrom.toISOString(),
      effectiveUntil: row.effectiveUntil?.toISOString() ?? null,
      recordedAt: row.recordedAt.toISOString(),
      activatedAt: row.activatedAt?.toISOString() ?? null,
      createdAt: row.createdAt.toISOString(),
    };
  }
}

export class PrismaOperationalModeRepository implements OperationalModeRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findCurrentByZone(
    zoneId: string,
  ): Promise<OperationalModeRecordData | null> {
    const row = await this.prisma.operationalModeRecord.findFirst({
      where: { zoneId, effectiveUntil: null },
      orderBy: { effectiveFrom: "desc" },
    });
    return row ? this.toRecord(row) : null;
  }

  async findByZone(zoneId: string): Promise<OperationalModeRecordData[]> {
    const rows = await this.prisma.operationalModeRecord.findMany({
      where: { zoneId },
      orderBy: { effectiveFrom: "desc" },
    });
    return rows.map((r) => this.toRecord(r));
  }

  private toRecord(row: {
    id: string;
    zoneId: string;
    mode: string;
    effectiveFrom: Date;
    effectiveUntil: Date | null;
    recordedAt: Date;
    createdAt: Date;
  }): OperationalModeRecordData {
    return {
      id: row.id,
      zoneId: row.zoneId,
      mode: row.mode,
      effectiveFrom: row.effectiveFrom.toISOString(),
      effectiveUntil: row.effectiveUntil?.toISOString() ?? null,
      recordedAt: row.recordedAt.toISOString(),
      createdAt: row.createdAt.toISOString(),
    };
  }
}
