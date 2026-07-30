export const moduleDomain = "artifacts" as const;

export interface ArtifactRecord {
  id: string;
  tenantId: string;
  producerId: string;
  facilityId: string | null;
  zoneId: string | null;
  privacyClass: string;
  retentionStatus: string;
  createdAt: string;
  updatedAt: string;
}

export interface ArtifactVersionRecord {
  id: string;
  artifactId: string;
  versionNumber: number;
  mediaType: string;
  sizeBytes: string;
  contentHash: string;
  captureTime: string;
  uploadTime: string;
  transformationLineage: unknown;
  createdAt: string;
}

export interface ArtifactRepository {
  findById(id: string): Promise<ArtifactRecord | null>;
  list(limit?: number): Promise<ArtifactRecord[]>;
}

export interface ArtifactVersionRepository {
  findByArtifact(artifactId: string): Promise<ArtifactVersionRecord[]>;
}
