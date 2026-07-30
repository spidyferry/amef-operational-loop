import { createHash, randomUUID } from "node:crypto";
import { prisma } from "@/server/db";
import { getMinioClient } from "@/server/minio";
import { parseEnv } from "@/server/env";

const ALLOWED = new Set([
  "image/jpeg",
  "image/png",
  "application/json",
  "video/mp4",
]);
const DEFAULT_MAX = 25 * 1024 * 1024;
export class ArtifactError extends Error {
  constructor(
    message: string,
    public status = 400,
    public code = "ARTIFACT_ERROR",
  ) {
    super(message);
  }
}
export class ArtifactService {
  async initiate(
    input: {
      producerId: string;
      facilityId?: string;
      zoneId?: string;
      cameraId?: string;
      mediaType: string;
      sizeBytes: number;
      contentHash: string;
      captureTime: string;
      privacyClassification?: string;
    },
    ctx: { tenantId: string; actorUserId: string },
  ) {
    if (!ALLOWED.has(input.mediaType))
      throw new ArtifactError(
        "Unsupported Artifact media type",
        415,
        "INVALID_MEDIA_TYPE",
      );
    if (input.sizeBytes <= 0 || input.sizeBytes > DEFAULT_MAX)
      throw new ArtifactError(
        "Artifact payload is outside configured limit",
        413,
        "PAYLOAD_TOO_LARGE",
      );
    const producer = await prisma.producer.findFirst({
      where: { id: input.producerId, tenantId: ctx.tenantId },
    });
    if (!producer)
      throw new ArtifactError("Producer not available", 403, "PRODUCER_DENIED");
    const env = parseEnv();
    const artifactId = randomUUID();
    const objectKey = `artifacts/${ctx.tenantId}/${artifactId}/v1/original`;
    const artifact = await prisma.$transaction(async (tx) => {
      const a = await tx.artifact.create({
        data: {
          id: artifactId,
          tenantId: ctx.tenantId,
          producerId: input.producerId,
          facilityId: input.facilityId,
          zoneId: input.zoneId,
          cameraId: input.cameraId,
          privacyClass: input.privacyClassification ?? "PRIVATE",
          retentionStatus: "ACTIVE",
          versions: {
            create: {
              versionNumber: 1,
              mediaType: input.mediaType,
              sizeBytes: BigInt(input.sizeBytes),
              contentHash: input.contentHash,
              captureTime: new Date(input.captureTime),
              sourceCaptureTime: new Date(input.captureTime),
              availability: "PENDING_UPLOAD",
              storageRefs: { create: { bucket: env.MINIO_BUCKET, objectKey } },
            },
          },
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "ArtifactUploadInitiated",
          eventVersion: 1,
          subject: `artifact:${a.id}`,
          payload: { artifactId: a.id, objectKey },
          occurredAt: new Date(),
        },
      });
      return a;
    });
    const uploadUrl = await getMinioClient().presignedPutObject(
      env.MINIO_BUCKET,
      objectKey,
      15 * 60,
    );
    return {
      artifactId: artifact.id,
      uploadUrl,
      expiresInSeconds: 900,
      requiredHeaders: { "content-type": input.mediaType },
    };
  }
  async complete(id: string, input: { contentHash: string }, tenantId: string) {
    const env = parseEnv();
    const a = await prisma.artifact.findFirst({
      where: { id, tenantId },
      include: {
        versions: {
          include: { storageRefs: true },
          orderBy: { versionNumber: "desc" },
          take: 1,
        },
      },
    });
    if (!a || !a.versions[0] || !a.versions[0].storageRefs[0])
      throw new ArtifactError("Artifact not found", 404, "NOT_FOUND");
    const v = a.versions[0];
    const ref = v.storageRefs[0];
    if (!ref)
      throw new ArtifactError(
        "Artifact storage reference not found",
        422,
        "STORAGE_REFERENCE_MISSING",
      );
    let stat;
    try {
      stat = await getMinioClient().statObject(ref.bucket, ref.objectKey);
    } catch {
      throw new ArtifactError(
        "Uploaded object does not exist",
        422,
        "OBJECT_MISSING",
      );
    }
    if (BigInt(stat.size) !== v.sizeBytes)
      throw new ArtifactError(
        "Uploaded object length mismatch",
        422,
        "SIZE_MISMATCH",
      );
    if (input.contentHash !== v.contentHash)
      throw new ArtifactError(
        "Artifact hash declaration mismatch",
        422,
        "HASH_MISMATCH",
      );
    return prisma.$transaction(async (tx) => {
      const updated = await tx.artifactVersion.update({
        where: { id: v.id },
        data: { availability: "AVAILABLE", uploadTime: new Date() },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "ArtifactStored",
          eventVersion: 1,
          subject: `artifact:${id}`,
          payload: { artifactId: id, artifactVersionId: v.id },
          occurredAt: new Date(),
        },
      });
      return updated;
    });
  }
  async get(id: string, tenantId: string) {
    const a = await prisma.artifact.findFirst({
      where: { id, tenantId },
      include: {
        versions: { include: { storageRefs: true } },
        producer: true,
        camera: true,
      },
    });
    if (!a) throw new ArtifactError("Artifact not found", 404, "NOT_FOUND");
    return a;
  }
  async download(id: string, tenantId: string, purpose: string) {
    const a = await this.get(id, tenantId);
    const v = a.versions.find((x) => x.availability === "AVAILABLE");
    if (!v || !v.storageRefs[0])
      throw new ArtifactError(
        "Artifact is not available",
        409,
        "NOT_AVAILABLE",
      );
    const url = await getMinioClient().presignedGetObject(
      v.storageRefs[0].bucket,
      v.storageRefs[0].objectKey,
      300,
    );
    await prisma.auditEvent.create({
      data: {
        tenantId,
        actorType: "USER",
        action: "artifact.download",
        resourceType: "Artifact",
        resourceId: id,
        details: { purpose, expiresInSeconds: 300 },
        occurredAt: new Date(),
      },
    });
    return { url, expiresInSeconds: 300, purpose };
  }
  async lineage(id: string, tenantId: string) {
    const a = await this.get(id, tenantId);
    const transformations = await prisma.artifactTransformation.findMany({
      where: {
        OR: [
          { sourceArtifactVersionId: { in: a.versions.map((v) => v.id) } },
          { targetArtifactVersionId: { in: a.versions.map((v) => v.id) } },
        ],
      },
    });
    return { artifact: a, transformations };
  }
}
export const artifactService = new ArtifactService();
