import type { PrismaClient } from "@prisma/client";
import type {
  ArtifactRepository,
  ArtifactVersionRepository,
  ArtifactRecord,
  ArtifactVersionRecord,
} from "../domain";

export class PrismaArtifactRepository implements ArtifactRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<ArtifactRecord | null> {
    const row = await this.prisma.artifact.findUnique({ where: { id } });
    return row ? this.toRecord(row) : null;
  }

  async list(limit: number = 50): Promise<ArtifactRecord[]> {
    const rows = await this.prisma.artifact.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return rows.map((r) => this.toRecord(r));
  }

  private toRecord(row: {
    id: string;
    tenantId: string;
    producerId: string;
    facilityId: string | null;
    zoneId: string | null;
    privacyClass: string;
    retentionStatus: string;
    createdAt: Date;
    updatedAt: Date;
  }): ArtifactRecord {
    return {
      id: row.id,
      tenantId: row.tenantId,
      producerId: row.producerId,
      facilityId: row.facilityId,
      zoneId: row.zoneId,
      privacyClass: row.privacyClass,
      retentionStatus: row.retentionStatus,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}

export class PrismaArtifactVersionRepository implements ArtifactVersionRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByArtifact(artifactId: string): Promise<ArtifactVersionRecord[]> {
    const rows = await this.prisma.artifactVersion.findMany({
      where: { artifactId },
      orderBy: { versionNumber: "asc" },
    });
    return rows.map((r) => this.toRecord(r));
  }

  private toRecord(row: {
    id: string;
    artifactId: string;
    versionNumber: number;
    mediaType: string;
    sizeBytes: bigint;
    contentHash: string;
    captureTime: Date;
    uploadTime: Date;
    transformationLineage: unknown;
    createdAt: Date;
  }): ArtifactVersionRecord {
    return {
      id: row.id,
      artifactId: row.artifactId,
      versionNumber: row.versionNumber,
      mediaType: row.mediaType,
      sizeBytes: row.sizeBytes.toString(),
      contentHash: row.contentHash,
      captureTime: row.captureTime.toISOString(),
      uploadTime: row.uploadTime.toISOString(),
      transformationLineage: row.transformationLineage,
      createdAt: row.createdAt.toISOString(),
    };
  }
}
