import { Prisma, type PrismaClient } from "@prisma/client";
import {
  assignmentSchema,
  comparisonSchema,
  integrityHash,
  stateDifference,
  validationOutcome,
} from "../domain";
export class ValidationError extends Error {
  constructor(
    message: string,
    public status = 400,
    public code = "VALIDATION_ERROR",
  ) {
    super(message);
  }
}
const stateOf = (v: any) =>
  typeof v === "string"
    ? v
    : v && typeof v === "object"
      ? (v.candidateState ?? v.state ?? null)
      : null;
export class ValidationService {
  constructor(private prisma: PrismaClient) {}
  async assign(
    raw: unknown,
    ctx: {
      tenantId: string;
      actorUserId: string;
      correlationId?: string;
      causationId?: string;
    },
  ) {
    const x = assignmentSchema.parse(raw);
    const evidence = await this.prisma.evidence.findFirst({
      where: { id: x.referenceEvidenceId, tenantId: ctx.tenantId },
      include: { qualificationRecord: true },
    });
    if (!evidence)
      throw new ValidationError(
        "Qualified Evidence reference not found",
        404,
        "REFERENCE_NOT_FOUND",
      );
    if (
      !["QUALIFIED", "QUALIFIED_WITH_LIMITATIONS"].includes(
        evidence.qualificationRecord.outcome,
      )
    )
      throw new ValidationError(
        "Validation Reference must be qualified Evidence",
        422,
        "REFERENCE_NOT_QUALIFIED",
      );
    return this.prisma.$transaction(async (tx) => {
      const row = await tx.validationReferenceAssignment.create({
        data: {
          tenantId: ctx.tenantId,
          referenceEvidenceId: evidence.id,
          targetType: x.targetType,
          targetId: x.targetId,
          role: x.role,
          purpose: x.purpose,
          scope: x.scope as Prisma.InputJsonValue,
          assignedBy: ctx.actorUserId,
          eligibilityBasis: {
            qualificationRecordId: evidence.qualificationRecordId,
            qualificationOutcome: evidence.qualificationRecord.outcome,
            evidenceLifecycle: evidence.lifecycle,
          },
          limitations: x.limitations,
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "ValidationReferenceAssigned",
          eventVersion: 1,
          subject: `validation-reference:${row.id}`,
          payload: {
            assignmentId: row.id,
            evidenceId: evidence.id,
            targetType: x.targetType,
            targetId: x.targetId,
          },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
          causationId: ctx.causationId,
        },
      });
      return row;
    });
  }
  async compare(
    raw: unknown,
    ctx: {
      tenantId: string;
      actorUserId: string;
      correlationId?: string;
      causationId?: string;
    },
  ) {
    const x = comparisonSchema.parse(raw);
    const assignment =
      await this.prisma.validationReferenceAssignment.findFirst({
        where: { id: x.assignmentId, tenantId: ctx.tenantId },
        include: {
          referenceEvidence: {
            include: {
              artifactReferences: true,
              observation: { include: { exposures: true } },
              qualificationRecord: true,
            },
          },
        },
      });
    if (!assignment)
      throw new ValidationError("Validation assignment not found", 404);
    const target = await this.loadTarget(
      assignment.targetType,
      assignment.targetId,
      ctx.tenantId,
    );
    if (!target)
      throw new ValidationError(
        "Validation target not found",
        404,
        "TARGET_NOT_FOUND",
      );
    const ref = assignment.referenceEvidence;
    const refState = stateOf(ref.normalizedValue);
    const targetState =
      target.candidateState ?? stateOf(target.normalizedValue);
    const facilityMatch =
      !target.facilityId ||
      !ref.facilityId ||
      target.facilityId === ref.facilityId;
    const zoneMatch =
      !target.zoneId || !ref.zoneId || target.zoneId === ref.zoneId;
    const zoneVersionMatch =
      !target.zoneVersionId ||
      !ref.zoneVersionId ||
      target.zoneVersionId === ref.zoneVersionId;
    const targetTime = target.referenceTime ?? target.representedTime;
    const timeDiff = targetTime
      ? Math.abs(
          new Date(targetTime).getTime() - ref.representedTime.getTime(),
        ) / 1000
      : null;
    const timeMatch = timeDiff === null || timeDiff <= x.timeToleranceSeconds;
    const comparable =
      !facilityMatch || !zoneMatch
        ? "NOT_COMPARABLE"
        : !zoneVersionMatch || !timeMatch
          ? "PARTIALLY_COMPARABLE"
          : "COMPARABLE";
    const refArtifacts = new Set(
      ref.artifactReferences.map((a: any) => a.artifactId),
    );
    const targetArtifacts = new Set(
      (target.artifactReferences ?? []).map((a: any) => a.artifactId),
    );
    const sameArtifact = [...refArtifacts].some((id) =>
      targetArtifacts.has(id),
    );
    const exposure = (ref.observation?.exposures ?? []).some((e: any) =>
      JSON.stringify(e.exposedValue ?? {}).includes(assignment.targetId),
    );
    const blindness =
      (ref.observation?.exposures ?? [])[0]?.blindnessState ?? "NOT_APPLICABLE";
    const diff = stateDifference(targetState, refState);
    const outcome = validationOutcome(diff, comparable);
    const absoluteDifference = this.numericDifference(target, ref);
    const relativeDifference =
      absoluteDifference !== null && Number(ref.normalizedValue) !== 0
        ? absoluteDifference / Math.abs(Number(ref.normalizedValue))
        : null;
    const limitations: string[] = [];
    if (comparable === "PARTIALLY_COMPARABLE")
      limitations.push("PARTIAL_COMPARABILITY");
    if (sameArtifact) limitations.push("SAME_ARTIFACT_INTERPRETIVE_VALIDATION");
    if (blindness !== "BLIND") limitations.push("NON_BLIND_VALIDATION");
    return this.prisma.$transaction(async (tx) => {
      const comparison = await tx.validationComparison.create({
        data: {
          tenantId: ctx.tenantId,
          assignmentId: assignment.id,
          targetType: assignment.targetType,
          targetId: assignment.targetId,
          targetEstimateId:
            assignment.targetType === "ESTIMATE"
              ? assignment.targetId
              : undefined,
          targetSafeAbstentionId:
            assignment.targetType === "SAFE_ABSTENTION"
              ? assignment.targetId
              : undefined,
          targetEvidenceId: assignment.targetType.includes("EVIDENCE")
            ? assignment.targetId
            : undefined,
          targetProjectionId:
            assignment.targetType === "CURRENT_STATUS_PROJECTION"
              ? assignment.targetId
              : undefined,
          methodVersion: "amef-validation-v1",
          configurationSnapshot: {
            timeToleranceSeconds: x.timeToleranceSeconds,
            configuredTolerance: x.configuredTolerance,
          },
          createdBy: ctx.actorUserId,
          completedAt: new Date(),
        },
      });
      await tx.validationComparabilityAssessment.create({
        data: {
          comparisonId: comparison.id,
          outcome: comparable,
          dimensions: {
            facilityMatch,
            zoneMatch,
            zoneVersionMatch,
            timeMatch,
            purposeMatch: !target.purpose || target.purpose === ref.purpose,
            unitMatch: !target.unit || !ref.unit || target.unit === ref.unit,
            artifactIdentity: sameArtifact,
          },
          timeDifferenceSeconds: timeDiff,
          coverageAssessment: {
            reference: ref.spatialCoverage,
            target: target.spatialCoverage ?? null,
          },
          limitations:
            comparable === "COMPARABLE" ? [] : ["COMPARABILITY_LIMITATION"],
        },
      });
      await tx.validationIndependenceAssessment.create({
        data: {
          comparisonId: comparison.id,
          classification: sameArtifact
            ? "INTERPRETIVE_DEPENDENT"
            : exposure
              ? "EXPOSED_DEPENDENT"
              : "INDEPENDENCE_NOT_ESTABLISHED",
          confidence: sameArtifact ? 0.95 : exposure ? 0.8 : 0.6,
          dimensions: {
            sameArtifact,
            estimateExposure: exposure,
            organizationalRoleNotSufficient: true,
            temporalIndependence: timeDiff,
          },
          sameArtifact,
          estimateExposure: exposure,
          taskBlindness: blindness,
          limitations: sameArtifact ? ["SAME_ARTIFACT"] : [],
        },
      });
      await tx.validationBlindnessAssessment.create({
        data: {
          comparisonId: comparison.id,
          blindness,
          exposureDetails: {
            exposureDetected: exposure,
            source: "ObservationExposure",
          },
          limitationCodes: blindness === "BLIND" ? [] : ["POTENTIAL_EXPOSURE"],
        },
      });
      const payload = {
        comparisonId: comparison.id,
        outcome,
        diff,
        absoluteDifference,
        relativeDifference,
        limitations,
      };
      const record = await tx.validationRecord.create({
        data: {
          comparisonId: comparison.id,
          outcome,
          absoluteDifference,
          relativeDifference,
          configuredTolerance: x.configuredTolerance,
          candidateStateDifference: diff,
          direction:
            diff === null ? null : diff > 0 ? "TARGET_HIGHER" : "TARGET_LOWER",
          reasons: [outcome],
          limitations,
          integrityHash: integrityHash(payload),
          dimensions: {
            create: [
              {
                dimension: "CANDIDATE_STATE",
                targetValue: targetState ?? Prisma.JsonNull,
                referenceValue: refState ?? Prisma.JsonNull,
                outcome: diff === 0 ? "MATCH" : "DIFFERENT",
              },
              {
                dimension: "TIME_ALIGNMENT",
                targetValue: targetTime
                  ? new Date(targetTime).toISOString()
                  : Prisma.JsonNull,
                referenceValue: ref.representedTime.toISOString(),
                outcome: timeMatch ? "ALIGNED" : "OUTSIDE_TOLERANCE",
              },
              {
                dimension: "COVERAGE",
                targetValue: (target.spatialCoverage ?? Prisma.JsonNull) as any,
                referenceValue: (ref.spatialCoverage ?? Prisma.JsonNull) as any,
                outcome: comparable === "COMPARABLE" ? "COMPATIBLE" : "LIMITED",
              },
            ],
          },
        },
      });
      let candidate = null;
      if (x.proposeLearningCandidate) {
        candidate = await tx.candidateOperationalExperience.create({
          data: {
            validationRecordId: record.id,
            tenantId: ctx.tenantId,
            payload: {
              validationRecordId: record.id,
              targetType: assignment.targetType,
              targetId: assignment.targetId,
              referenceEvidenceId: ref.id,
              outcome,
              limitations,
            },
          },
        });
        await tx.outboxEvent.create({
          data: {
            eventType: "LearningCandidateProposed",
            eventVersion: 1,
            subject: `validation:${record.id}`,
            payload: {
              candidateId: candidate.id,
              validationRecordId: record.id,
            },
            occurredAt: new Date(),
            correlationId: ctx.correlationId,
            causationId: comparison.id,
          },
        });
      }
      await tx.outboxEvent.create({
        data: {
          eventType: limitations.length
            ? "ValidationCompletedWithLimitations"
            : "ValidationComparisonCompleted",
          eventVersion: 1,
          subject: `validation:${record.id}`,
          payload: {
            validationRecordId: record.id,
            comparisonId: comparison.id,
            outcome,
          },
          occurredAt: new Date(),
          correlationId: ctx.correlationId,
          causationId: comparison.id,
        },
      });
      return { comparison, record, candidate };
    });
  }
  async listAssignments(tenantId: string) {
    return this.prisma.validationReferenceAssignment.findMany({
      where: { tenantId },
      include: { referenceEvidence: true },
      orderBy: { assignedAt: "desc" },
      take: 100,
    });
  }
  async getAssignment(id: string, tenantId: string) {
    return this.prisma.validationReferenceAssignment.findFirst({
      where: { id, tenantId },
      include: { referenceEvidence: true, comparisons: true },
    });
  }
  async listComparisons(tenantId: string) {
    return this.prisma.validationComparison.findMany({
      where: { tenantId },
      include: {
        comparability: true,
        independence: true,
        blindness: true,
        record: true,
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  }
  async getComparison(id: string, tenantId: string) {
    return this.prisma.validationComparison.findFirst({
      where: { id, tenantId },
      include: {
        assignment: { include: { referenceEvidence: true } },
        comparability: true,
        independence: true,
        blindness: true,
        record: { include: { dimensions: true, learningCandidate: true } },
        failures: true,
      },
    });
  }
  async listRecords(tenantId: string) {
    return this.prisma.validationRecord.findMany({
      where: { comparison: { tenantId } },
      include: { comparison: true, dimensions: true },
      orderBy: { completedAt: "desc" },
      take: 100,
    });
  }
  async getRecord(id: string, tenantId: string) {
    return this.prisma.validationRecord.findFirst({
      where: { id, comparison: { tenantId } },
      include: {
        comparison: {
          include: {
            assignment: { include: { referenceEvidence: true } },
            comparability: true,
            independence: true,
            blindness: true,
          },
        },
        dimensions: true,
        learningCandidate: true,
      },
    });
  }
  async forEstimate(id: string, tenantId: string) {
    return this.prisma.validationRecord.findMany({
      where: { comparison: { tenantId, targetEstimateId: id } },
      include: { comparison: true, dimensions: true },
    });
  }
  async forEvidence(id: string, tenantId: string) {
    return this.prisma.validationRecord.findMany({
      where: {
        comparison: {
          tenantId,
          OR: [
            { targetEvidenceId: id },
            { assignment: { referenceEvidenceId: id } },
          ],
        },
      },
      include: { comparison: true, dimensions: true },
    });
  }
  private numericDifference(target: any, ref: any) {
    const a = Number(target.occupancyRatio ?? target.normalizedValue);
    const b = Number(ref.normalizedValue);
    return Number.isFinite(a) && Number.isFinite(b) ? Math.abs(a - b) : null;
  }
  private async loadTarget(
    type: string,
    id: string,
    tenantId: string,
  ): Promise<any> {
    if (type === "ESTIMATE")
      return this.prisma.estimate.findFirst({ where: { id, tenantId } });
    if (type === "SAFE_ABSTENTION")
      return this.prisma.safeAbstention.findFirst({ where: { id, tenantId } });
    if (type.includes("EVIDENCE"))
      return this.prisma.evidence.findFirst({
        where: { id, tenantId },
        include: {
          artifactReferences: true,
          observation: { include: { exposures: true } },
        },
      });
    if (type === "CURRENT_STATUS_PROJECTION")
      return this.prisma.currentStatusProjection.findFirst({
        where: { id, tenantId },
      });
    return null;
  }
}
