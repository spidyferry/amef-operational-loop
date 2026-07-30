import type { PrismaClient } from "@prisma/client";
import type { FacilityRepository, FacilityRecord } from "../domain";

export class PrismaFacilityRepository implements FacilityRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<FacilityRecord | null> {
    const row = await this.prisma.facility.findUnique({ where: { id } });
    return row ? this.toRecord(row) : null;
  }

  async list(): Promise<FacilityRecord[]> {
    const rows = await this.prisma.facility.findMany({
      orderBy: { name: "asc" },
    });
    return rows.map((r) => this.toRecord(r));
  }

  async listByTenant(tenantId: string): Promise<FacilityRecord[]> {
    const rows = await this.prisma.facility.findMany({
      where: { tenantId },
      orderBy: { name: "asc" },
    });
    return rows.map((r) => this.toRecord(r));
  }

  private toRecord(row: {
    id: string;
    tenantId: string;
    name: string;
    description: string | null;
    createdAt: Date;
    updatedAt: Date;
  }): FacilityRecord {
    return {
      id: row.id,
      tenantId: row.tenantId,
      name: row.name,
      description: row.description,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
