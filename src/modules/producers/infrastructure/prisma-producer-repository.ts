import type { PrismaClient } from "@prisma/client";
import type { ProducerRepository, ProducerRecord } from "../domain";

export class PrismaProducerRepository implements ProducerRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<ProducerRecord | null> {
    const row = await this.prisma.producer.findUnique({ where: { id } });
    return row ? this.toRecord(row) : null;
  }

  async list(): Promise<ProducerRecord[]> {
    const rows = await this.prisma.producer.findMany({
      orderBy: { name: "asc" },
    });
    return rows.map((r) => this.toRecord(r));
  }

  async listByTenant(tenantId: string): Promise<ProducerRecord[]> {
    const rows = await this.prisma.producer.findMany({
      where: { tenantId },
      orderBy: { name: "asc" },
    });
    return rows.map((r) => this.toRecord(r));
  }

  private toRecord(row: {
    id: string;
    tenantId: string;
    name: string;
    producerType: string;
    createdAt: Date;
    updatedAt: Date;
  }): ProducerRecord {
    return {
      id: row.id,
      tenantId: row.tenantId,
      name: row.name,
      producerType: row.producerType,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
