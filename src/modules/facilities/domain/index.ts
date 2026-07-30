export const moduleDomain = "facilities" as const;

export interface FacilityRecord {
  id: string;
  tenantId: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FacilityRepository {
  findById(id: string): Promise<FacilityRecord | null>;
  list(): Promise<FacilityRecord[]>;
  listByTenant(tenantId: string): Promise<FacilityRecord[]>;
}
