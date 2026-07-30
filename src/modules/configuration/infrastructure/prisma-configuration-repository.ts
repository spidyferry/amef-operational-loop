import type { PrismaClient } from "@prisma/client";
import type {
  ConfigurationRepository,
  ConfigurationItemRecord,
  ConfigurationVersionRecord,
  ConfigurationBundleRecord,
} from "../domain";

export class PrismaConfigurationRepository implements ConfigurationRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findItemByKey(key: string): Promise<ConfigurationItemRecord | null> {
    const row = await this.prisma.configurationItem.findUnique({
      where: { key },
    });
    return row ? this.toItemRecord(row) : null;
  }

  async listItems(): Promise<ConfigurationItemRecord[]> {
    const rows = await this.prisma.configurationItem.findMany({
      orderBy: { key: "asc" },
    });
    return rows.map((r) => this.toItemRecord(r));
  }

  async findActiveVersionByKey(
    key: string,
  ): Promise<ConfigurationVersionRecord | null> {
    const item = await this.prisma.configurationItem.findUnique({
      where: { key },
    });
    if (!item) return null;
    const row = await this.prisma.configurationVersion.findFirst({
      where: { itemId: item.id, status: "ACTIVE" },
      orderBy: { versionNumber: "desc" },
    });
    return row ? this.toVersionRecord(row) : null;
  }

  async findVersionsByItem(
    itemId: string,
  ): Promise<ConfigurationVersionRecord[]> {
    const rows = await this.prisma.configurationVersion.findMany({
      where: { itemId },
      orderBy: { versionNumber: "asc" },
    });
    return rows.map((r) => this.toVersionRecord(r));
  }

  async findBundleById(id: string): Promise<ConfigurationBundleRecord | null> {
    const row = await this.prisma.configurationBundle.findUnique({
      where: { id },
    });
    return row ? this.toBundleRecord(row) : null;
  }

  async listBundles(): Promise<ConfigurationBundleRecord[]> {
    const rows = await this.prisma.configurationBundle.findMany({
      orderBy: { createdAt: "desc" },
    });
    return rows.map((r) => this.toBundleRecord(r));
  }

  private toItemRecord(row: {
    id: string;
    key: string;
    description: string | null;
    dataType: string;
    createdAt: Date;
    updatedAt: Date;
  }): ConfigurationItemRecord {
    return {
      id: row.id,
      key: row.key,
      description: row.description,
      dataType: row.dataType,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  private toVersionRecord(row: {
    id: string;
    itemId: string;
    versionNumber: number;
    value: unknown;
    status: string;
    scopeType: string;
    scopeId: string | null;
    effectiveFrom: Date;
    effectiveUntil: Date | null;
    recordedAt: Date;
    approvedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }): ConfigurationVersionRecord {
    return {
      id: row.id,
      itemId: row.itemId,
      versionNumber: row.versionNumber,
      value: row.value,
      status: row.status,
      scopeType: row.scopeType,
      scopeId: row.scopeId,
      effectiveFrom: row.effectiveFrom.toISOString(),
      effectiveUntil: row.effectiveUntil?.toISOString() ?? null,
      recordedAt: row.recordedAt.toISOString(),
      approvedAt: row.approvedAt?.toISOString() ?? null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  private toBundleRecord(row: {
    id: string;
    name: string;
    status: string;
    frozenAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }): ConfigurationBundleRecord {
    return {
      id: row.id,
      name: row.name,
      status: row.status,
      frozenAt: row.frozenAt?.toISOString() ?? null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
