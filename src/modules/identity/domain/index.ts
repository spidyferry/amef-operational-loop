export const moduleDomain = "identity" as const;

export interface UserRecord {
  id: string;
  tenantId: string;
  email: string;
  displayName: string;
  status: string;
  passwordHash: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserRepository {
  findById(id: string): Promise<UserRecord | null>;
  findByTenantAndEmail(
    tenantId: string,
    email: string,
  ): Promise<UserRecord | null>;
  listByTenant(tenantId: string): Promise<UserRecord[]>;
}
