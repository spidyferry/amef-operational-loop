export const moduleDomain = "zones" as const;

export interface ZoneRecord {
  id: string;
  facilityId: string;
  stableKey: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ZoneVersionRecord {
  id: string;
  zoneId: string;
  versionNumber: number;
  name: string;
  geometry: unknown;
  metadata: unknown;
  effectiveFrom: string;
  effectiveUntil: string | null;
  recordedAt: string;
  createdAt: string;
}

export interface ZoneCapacityVersionRecord {
  id: string;
  zoneVersionId: string;
  versionNumber: number;
  capacity: number;
  capacityUnit: string;
  status: string;
  effectiveFrom: string;
  effectiveUntil: string | null;
  recordedAt: string;
  activatedAt: string | null;
  createdAt: string;
}

export interface OperationalModeRecordData {
  id: string;
  zoneId: string;
  mode: string;
  effectiveFrom: string;
  effectiveUntil: string | null;
  recordedAt: string;
  createdAt: string;
}

export interface ZoneRepository {
  findById(id: string): Promise<ZoneRecord | null>;
  listByFacility(facilityId: string): Promise<ZoneRecord[]>;
}

export interface ZoneVersionRepository {
  findLatestByZone(zoneId: string): Promise<ZoneVersionRecord | null>;
  findByZone(zoneId: string): Promise<ZoneVersionRecord[]>;
}

export interface ZoneCapacityRepository {
  findActiveByZoneVersion(
    zoneVersionId: string,
  ): Promise<ZoneCapacityVersionRecord | null>;
  findByZoneVersion(
    zoneVersionId: string,
  ): Promise<ZoneCapacityVersionRecord[]>;
}

export interface OperationalModeRepository {
  findCurrentByZone(zoneId: string): Promise<OperationalModeRecordData | null>;
  findByZone(zoneId: string): Promise<OperationalModeRecordData[]>;
}
