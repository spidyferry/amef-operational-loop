import type { PrismaClient } from "@prisma/client";
import type { UserRepository, UserRecord } from "../domain";

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<UserRecord | null> {
    const row = await this.prisma.user.findUnique({ where: { id } });
    return row ? this.toRecord(row) : null;
  }

  async findByTenantAndEmail(
    tenantId: string,
    email: string,
  ): Promise<UserRecord | null> {
    const row = await this.prisma.user.findUnique({
      where: { tenantId_email: { tenantId, email } },
    });
    return row ? this.toRecord(row) : null;
  }

  async listByTenant(tenantId: string): Promise<UserRecord[]> {
    const rows = await this.prisma.user.findMany({
      where: { tenantId },
      orderBy: { displayName: "asc" },
    });
    return rows.map((r) => this.toRecord(r));
  }

  private toRecord(row: {
    id: string;
    tenantId: string;
    email: string;
    displayName: string;
    status: string;
    passwordHash: string | null;
    createdAt: Date;
    updatedAt: Date;
  }): UserRecord {
    return {
      id: row.id,
      tenantId: row.tenantId,
      email: row.email,
      displayName: row.displayName,
      status: row.status,
      passwordHash: row.passwordHash,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
