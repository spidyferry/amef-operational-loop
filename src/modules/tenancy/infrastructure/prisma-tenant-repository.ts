import type { PrismaClient } from "@prisma/client";
import type { TenantRepository, TenantRecord } from "../domain";

export class PrismaTenantRepository implements TenantRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<TenantRecord | null> {
    const row = await this.prisma.tenant.findUnique({ where: { id } });
    return row ? this.toRecord(row) : null;
  }

  async findBySlug(slug: string): Promise<TenantRecord | null> {
    const row = await this.prisma.tenant.findUnique({ where: { slug } });
    return row ? this.toRecord(row) : null;
  }

  async list(): Promise<TenantRecord[]> {
    const rows = await this.prisma.tenant.findMany({
      orderBy: { name: "asc" },
    });
    return rows.map((r) => this.toRecord(r));
  }

  private toRecord(row: {
    id: string;
    name: string;
    slug: string;
    status: string;
    createdAt: Date;
    updatedAt: Date;
  }): TenantRecord {
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      status: row.status,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
