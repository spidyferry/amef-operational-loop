import { createHash } from "node:crypto";
import { prisma } from "@/server/db";
import { technicalIntakeService } from "@/modules/observations";
import { deterministicMock } from "../domain/mock";
export class CvService {
  async mock(
    input: {
      artifactId: string;
      deploymentId: string;
      occupiedCount: number;
      confidence?: number;
      triggerQualification?: boolean;
    },
    ctx: { tenantId: string; actorUserId: string },
  ) {
    const artifact = await prisma.artifact.findFirst({
      where: { id: input.artifactId, tenantId: ctx.tenantId },
      include: {
        versions: {
          where: { availability: "AVAILABLE" },
          orderBy: { versionNumber: "desc" },
          take: 1,
        },
      },
    });
    if (!artifact || !artifact.versions[0])
      throw new Error("Available Artifact required");
    const deployment = await prisma.modelDeployment.findFirst({
      where: {
        id: input.deploymentId,
        tenantId: ctx.tenantId,
        lifecycle: "ACTIVE",
      },
      include: {
        modelVersion: true,
        producer: {
          include: { registrations: { where: { status: "ACTIVE" }, take: 1 } },
        },
        scopes: true,
      },
    });
    if (!deployment || !deployment.producer.registrations[0])
      throw new Error("Active Model Deployment required");
    const capacity = artifact.zoneId
      ? await prisma.zoneCapacityVersion.findFirst({
          where: { zoneId: artifact.zoneId, lifecycle: "ACTIVE" },
          orderBy: { effectiveFrom: "desc" },
        })
      : null;
    const output = deterministicMock({
      occupied: input.occupiedCount,
      capacity: capacity ? Number(capacity.capacity) : undefined,
      confidence: input.confidence,
    });
    const capture =
      artifact.versions[0].correctedCaptureTime ??
      artifact.versions[0].captureTime;
    const claims: any[] = [
      {
        type: "VEHICLE_CLASS_COUNT",
        originalValue: output.vehicleCounts,
        normalizedValue: output.vehicleCounts,
        unit: "COUNT",
        producerConfidence: output.modelConfidence,
        provenance: {
          artifactId: artifact.id,
          modelVersionId: deployment.modelVersionId,
          inferenceAdapter: "DETERMINISTIC_MOCK",
        },
      },
      {
        type: "OCCUPIED_QUANTITY",
        originalValue: output.occupiedEquivalent,
        normalizedValue: output.occupiedEquivalent,
        unit: "CAR_EQUIVALENT_SPACE",
        producerConfidence: output.modelConfidence,
        provenance: {
          artifactId: artifact.id,
          modelVersionId: deployment.modelVersionId,
        },
      },
    ];
    if (output.candidateState)
      claims.push({
        type: "CANDIDATE_STATE",
        originalValue: output.candidateState,
        normalizedValue: output.candidateState,
        unit: "STATE",
        producerConfidence: output.modelConfidence,
        provenance: {
          artifactId: artifact.id,
          modelVersionId: deployment.modelVersionId,
          occupancyRatio: output.occupancyRatio,
        },
      });
    const key = createHash("sha256")
      .update(
        `${artifact.id}:${deployment.id}:${deployment.modelVersion.version}`,
      )
      .digest("hex");
    const obs = await technicalIntakeService.record(
      {
        producerId: deployment.producerId,
        producerRegistrationId: deployment.producer.registrations[0].id,
        observationMode: "MODEL_INFERENCE",
        schemaVersion: "cv-inference-v1",
        originalRepresentation: {
          output,
          modelVersion: deployment.modelVersion.version,
          inferenceTime: new Date().toISOString(),
        },
        facilityId: artifact.facilityId,
        zoneId: artifact.zoneId,
        representedTime: capture.toISOString(),
        representedTimePrecision: "EXACT",
        submittedTime: new Date().toISOString(),
        purposeHints: [
          deployment.deploymentType === "OPERATIONAL" ||
          deployment.deploymentType === "CANARY"
            ? "CURRENT_OPERATIONAL_ESTIMATION"
            : "RESEARCH_VALIDATION",
        ],
        claims,
        artifactIds: [artifact.id],
      },
      {
        tenantId: ctx.tenantId,
        actorUserId: ctx.actorUserId,
        mediaType: "application/json",
        payloadSize: 2048,
        idempotencyKey: `cv-${key}`,
      },
    );
    await (prisma as any).modelObservationLink.create({
      data: {
        deploymentId: deployment.id,
        modelVersionId: deployment.modelVersionId,
        observationId: obs.id,
        artifactId: artifact.id,
        purpose:
          deployment.deploymentType === "OPERATIONAL"
            ? "OPERATIONAL"
            : deployment.deploymentType === "CANARY"
              ? "CANARY"
              : deployment.deploymentType === "SHADOW"
                ? "SHADOW"
                : "SIMULATION",
        representedTime: capture,
        inferenceTime: new Date(),
        producerConfidence: output.modelConfidence,
        outputContractVersion: "cv-inference-v1",
      },
    });
    await prisma.outboxEvent.create({
      data: {
        eventType: "ModelInferenceObservationRecorded",
        eventVersion: 1,
        subject: `observation:${obs.id}`,
        payload: {
          observationId: obs.id,
          artifactId: artifact.id,
          deploymentId: deployment.id,
        },
        occurredAt: new Date(),
      },
    });
    return { observation: obs, output };
  }
  deployments(tenantId: string) {
    return prisma.modelDeployment.findMany({
      where: { tenantId },
      include: {
        modelVersion: { include: { family: true } },
        scopes: true,
        healthRecords: { orderBy: { assessedAt: "desc" }, take: 1 },
      },
    });
  }
  inference(observationId: string, tenantId: string) {
    return prisma.observation.findFirst({
      where: {
        id: observationId,
        tenantId,
        observationMode: "MODEL_INFERENCE",
      },
      include: {
        claims: true,
        artifactReferences: true,
        qualificationRecords: { include: { evidence: true } },
      },
    });
  }
}
export const cvService = new CvService();
