import { createHash } from "node:crypto";
import type { Prisma, PrismaClient } from "@prisma/client";

export const PUBLIC_STATUS_MESSAGE =
  "Belum ada hasil operasional AMEF untuk Zona ini.";
export const TECHNICAL_STATUS_MESSAGE =
  "Status tidak dapat dimuat karena gangguan teknis.";

export type PublicSort = "name" | "freshness" | "availability";
export type PublicSortDirection = "asc" | "desc";

export interface PublicQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  operationalMode?: string;
  outcomeType?: string;
  sort?: PublicSort;
  direction?: PublicSortDirection;
}

const stateRank: Record<string, number> = { S1: 1, S2: 2, S3: 3, S4: 4 };
const safePage = (value?: number) =>
  Math.max(1, Number.isFinite(value) ? Math.trunc(value!) : 1);
const safePageSize = (value?: number) =>
  Math.min(50, Math.max(1, Number.isFinite(value) ? Math.trunc(value!) : 12));
const now = () => new Date();

function ageSeconds(referenceTime: Date | null): number | null {
  return referenceTime
    ? Math.max(0, Math.floor((Date.now() - referenceTime.getTime()) / 1000))
    : null;
}

function toPublicStatus(zone: any, projection: any, mode: string) {
  if (!projection) {
    return {
      outcome_type: "NO_OPERATIONAL_RECORD",
      presentation_status: "NO_RECORD",
      message: PUBLIC_STATUS_MESSAGE,
      candidate_state: null,
      candidate_state_label: null,
      reference_time: null,
      update_age_seconds: null,
      confidence: null,
      top_state_support: null,
      reasons: [],
      limitations: [],
      operational_mode: mode,
      source_outcome_id: null,
    };
  }

  const isSafeAbstention =
    projection.canonicalOutcomeType === "SAFE_ABSTENTION";
  const isFailure =
    projection.canonicalOutcomeType === "PUBLICATION_TECHNICAL_FAILURE";
  return {
    outcome_type: projection.canonicalOutcomeType,
    presentation_status: projection.presentationStatus,
    message: isFailure
      ? TECHNICAL_STATUS_MESSAGE
      : isSafeAbstention
        ? "Unavailable"
        : null,
    candidate_state:
      isSafeAbstention || isFailure ? null : projection.candidateState,
    candidate_state_label:
      isSafeAbstention || isFailure ? null : projection.candidateStateLabel,
    reference_time: projection.referenceTime,
    update_age_seconds: ageSeconds(projection.referenceTime),
    confidence: projection.confidenceCategory
      ? {
          category: projection.confidenceCategory,
          score: Number(projection.confidenceScore),
        }
      : null,
    top_state_support:
      projection.confidenceScore == null
        ? null
        : Number(projection.confidenceScore),
    reasons: projection.reasons,
    limitations: projection.limitations,
    operational_mode: mode || projection.operationalMode,
    source_outcome_id: projection.sourceOutcomeId,
  };
}

export class PublicMonitorService {
  constructor(private readonly prisma: PrismaClient) {}

  private async activeModes(zoneIds: string[]) {
    if (!zoneIds.length) return new Map<string, string>();
    const at = now();
    const records = await this.prisma.operationalModeRecord.findMany({
      where: {
        zoneId: { in: zoneIds },
        lifecycle: "ACTIVE",
        effectiveFrom: { lte: at },
        OR: [{ effectiveUntil: null }, { effectiveUntil: { gt: at } }],
      },
      orderBy: [{ zoneId: "asc" }, { effectiveFrom: "desc" }],
      select: { zoneId: true, mode: true },
    });
    const result = new Map<string, string>();
    for (const record of records)
      if (!result.has(record.zoneId)) result.set(record.zoneId, record.mode);
    return result;
  }

  async listFacilities(query: PublicQuery = {}) {
    const page = safePage(query.page);
    const pageSize = safePageSize(query.pageSize);
    const facilities = await this.prisma.facility.findMany({
      where: {
        lifecycleStatus: "ACTIVE",
        tenant: { status: "active" },
        ...(query.search
          ? { name: { contains: query.search, mode: "insensitive" } }
          : {}),
      },
      select: {
        id: true,
        code: true,
        name: true,
        description: true,
        address: true,
        timezone: true,
        geographicCentre: true,
        zones: {
          where: { lifecycleStatus: "ACTIVE" },
          select: { id: true },
        },
      },
    });
    const facilityZoneIds = facilities.flatMap((facility) =>
      facility.zones.map((zone) => zone.id),
    );
    const [modes, projections] = await Promise.all([
      this.activeModes(facilityZoneIds),
      this.prisma.currentStatusProjection.findMany({
        where: { zoneId: { in: facilityZoneIds } },
      }),
    ]);
    const projectionByZone = new Map(
      projections.map((projection) => [projection.zoneId, projection]),
    );
    let rows = facilities.map((facility) => {
      const zoneStatuses = facility.zones.map((zone) => ({
        projection: projectionByZone.get(zone.id),
        mode: modes.get(zone.id) ?? "UNKNOWN_OPERATIONAL_MODE",
      }));
      const latest = zoneStatuses.reduce<Date | null>((acc, row) => {
        const ref = row.projection?.referenceTime ?? null;
        return !acc || (ref && ref > acc) ? ref : acc;
      }, null);
      return {
        id: facility.id,
        code: facility.code,
        name: facility.name,
        description: facility.description,
        address: facility.address,
        timezone: facility.timezone,
        geographic_centre: facility.geographicCentre,
        zone_count: facility.zones.length,
        operational_modes: [...new Set(zoneStatuses.map((row) => row.mode))],
        latest_reference_time: latest,
        latest_update_age_seconds: ageSeconds(latest),
        outcome_summary: zoneStatuses.reduce<Record<string, number>>(
          (acc, row) => {
            const key =
              row.projection?.canonicalOutcomeType ?? "NO_OPERATIONAL_RECORD";
            acc[key] = (acc[key] ?? 0) + 1;
            return acc;
          },
          {},
        ),
      };
    });
    if (query.operationalMode)
      rows = rows.filter((row) =>
        row.operational_modes.includes(query.operationalMode!),
      );
    if (query.outcomeType)
      rows = rows.filter(
        (row) => (row.outcome_summary[query.outcomeType!] ?? 0) > 0,
      );
    const direction = query.direction === "desc" ? -1 : 1;
    rows.sort((a, b) => {
      if (query.sort === "freshness")
        return (
          direction *
          ((a.latest_reference_time?.getTime() ?? 0) -
            (b.latest_reference_time?.getTime() ?? 0))
        );
      if (query.sort === "availability") {
        const ar = a.outcome_summary.ESTIMATE
          ? 0
          : a.outcome_summary.SAFE_ABSTENTION
            ? 1
            : 2;
        const br = b.outcome_summary.ESTIMATE
          ? 0
          : b.outcome_summary.SAFE_ABSTENTION
            ? 1
            : 2;
        return direction * (ar - br || a.name.localeCompare(b.name));
      }
      return direction * a.name.localeCompare(b.name);
    });
    const total = rows.length;
    const items = rows.slice((page - 1) * pageSize, page * pageSize);
    return {
      items,
      page,
      page_size: pageSize,
      total,
      total_pages: Math.max(1, Math.ceil(total / pageSize)),
    };
  }

  async facility(facilityId: string) {
    const facility = await this.prisma.facility.findFirst({
      where: {
        id: facilityId,
        lifecycleStatus: "ACTIVE",
        tenant: { status: "active" },
      },
      select: {
        id: true,
        code: true,
        name: true,
        description: true,
        address: true,
        timezone: true,
        geographicCentre: true,
      },
    });
    if (!facility) return null;
    return {
      id: facility.id,
      code: facility.code,
      name: facility.name,
      description: facility.description,
      address: facility.address,
      timezone: facility.timezone,
      geographic_centre: facility.geographicCentre,
    };
  }

  async zones(facilityId: string, query: PublicQuery = {}) {
    const facility = await this.facility(facilityId);
    if (!facility) return null;
    const page = safePage(query.page);
    const pageSize = safePageSize(query.pageSize);
    const zones = await this.prisma.parkingZone.findMany({
      where: {
        facilityId,
        lifecycleStatus: "ACTIVE",
        ...(query.search
          ? { name: { contains: query.search, mode: "insensitive" } }
          : {}),
      },
      select: {
        id: true,
        stableKey: true,
        name: true,
        description: true,
        zoneVersions: {
          where: { lifecycle: "ACTIVE" },
          orderBy: { effectiveFrom: "desc" },
          take: 1,
          select: {
            id: true,
            versionNumber: true,
            geometry: true,
            geometryType: true,
            floorOrLevel: true,
            supportedVehicleClasses: true,
          },
        },
        capacityVersions: {
          where: { lifecycle: "ACTIVE" },
          orderBy: { effectiveFrom: "desc" },
          take: 1,
          select: { capacity: true, capacityUnit: true },
        },
      },
    });
    const zoneIds = zones.map((zone) => zone.id);
    const [modes, projections] = await Promise.all([
      this.activeModes(zoneIds),
      this.prisma.currentStatusProjection.findMany({
        where: { zoneId: { in: zoneIds } },
      }),
    ]);
    const projectionByZone = new Map(
      projections.map((projection) => [projection.zoneId, projection]),
    );
    let rows = zones.map((zone) => ({
      id: zone.id,
      stable_key: zone.stableKey,
      name: zone.name,
      description: zone.description,
      zone_version: zone.zoneVersions[0]
        ? {
            id: zone.zoneVersions[0].id,
            version_number: zone.zoneVersions[0].versionNumber,
            geometry: zone.zoneVersions[0].geometry,
            geometry_type: zone.zoneVersions[0].geometryType,
            floor_or_level: zone.zoneVersions[0].floorOrLevel,
            supported_vehicle_classes:
              zone.zoneVersions[0].supportedVehicleClasses,
          }
        : null,
      capacity: zone.capacityVersions[0]
        ? {
            value: Number(zone.capacityVersions[0].capacity),
            unit: zone.capacityVersions[0].capacityUnit,
          }
        : null,
      status: toPublicStatus(
        zone,
        projectionByZone.get(zone.id),
        modes.get(zone.id) ?? "UNKNOWN_OPERATIONAL_MODE",
      ),
    }));
    if (query.operationalMode)
      rows = rows.filter(
        (row) => row.status.operational_mode === query.operationalMode,
      );
    if (query.outcomeType)
      rows = rows.filter(
        (row) => row.status.outcome_type === query.outcomeType,
      );
    const direction = query.direction === "desc" ? -1 : 1;
    rows.sort((a, b) => {
      if (query.sort === "freshness")
        return (
          direction *
          ((a.status.reference_time?.getTime() ?? 0) -
            (b.status.reference_time?.getTime() ?? 0))
        );
      if (query.sort === "availability")
        return (
          direction *
          ((stateRank[a.status.candidate_state ?? ""] ?? 99) -
            (stateRank[b.status.candidate_state ?? ""] ?? 99))
        );
      return direction * a.name.localeCompare(b.name);
    });
    const total = rows.length;
    return {
      facility,
      items: rows.slice((page - 1) * pageSize, page * pageSize),
      page,
      page_size: pageSize,
      total,
      total_pages: Math.max(1, Math.ceil(total / pageSize)),
    };
  }

  async zone(facilityId: string, zoneId: string) {
    const result = await this.zones(facilityId, { pageSize: 50 });
    if (!result) return null;
    const zone = result.items.find((item) => item.id === zoneId);
    return zone ? { facility: result.facility, zone } : null;
  }

  async currentStatus(facilityId: string, zoneId: string) {
    const data = await this.zone(facilityId, zoneId);
    if (!data) return null;
    return {
      facility: data.facility,
      zone: {
        id: data.zone.id,
        name: data.zone.name,
        zone_version: data.zone.zone_version,
        capacity: data.zone.capacity,
      },
      ...data.zone.status,
    };
  }
}

export function publicEtag(payload: unknown): string {
  return `\"${createHash("sha256").update(JSON.stringify(payload)).digest("hex")}\"`;
}
