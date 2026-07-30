import { createHash } from "node:crypto";
import { Prisma, type PrismaClient } from "@prisma/client";
import {
  conflictSeverity,
  orderedPair,
  RELATION_METHOD_VERSION,
} from "../domain";
const stable = (v: unknown) =>
  JSON.stringify(v, (_k, x) => (typeof x === "bigint" ? x.toString() : x));
const digest = (v: unknown) =>
  createHash("sha256").update(stable(v)).digest("hex");
const sem = (e: { qualifiedSemantics: string }) =>
  e.qualifiedSemantics.replace(/_CLAIM$/, "");
const jsonEqual = (a: unknown, b: unknown) => stable(a) === stable(b);
export class RelationAnalysisError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
export class RelationAnalysisService {
  constructor(private prisma: PrismaClient) {}
  async analyse(contextId: string, tenantId: string) {
    const context = await this.prisma.evaluationContext.findFirst({
      where: { id: contextId, tenantId },
      include: {
        results: {
          include: {
            evidence: {
              include: {
                artifactReferences: true,
                observation: { include: { exposures: true } },
              },
            },
          },
        },
      },
    });
    if (!context)
      throw new RelationAnalysisError("Evaluation context not found", 404);
    const results = [...context.results].sort((a, b) =>
      a.evidenceId.localeCompare(b.evidenceId),
    );
    return this.prisma.$transaction(async (tx) => {
      const comparabilities = [] as unknown[],
        conflicts = [] as unknown[],
        dependencies = [] as unknown[];
      for (let i = 0; i < results.length; i++)
        for (let j = i + 1; j < results.length; j++) {
          const l = results[i],
            r = results[j];
          if (!l || !r) continue;
          const le = l.evidence,
            re = r.evidence;
          const [leftResultId, rightResultId] = orderedPair(l.id, r.id);
          const [leftEvidenceId, rightEvidenceId] = orderedPair(le.id, re.id);
          const sameFacility = le.facilityId === re.facilityId,
            sameZone = le.zoneId === re.zoneId;
          const zoneVersionCompatible =
            !le.zoneVersionId ||
            !re.zoneVersionId ||
            le.zoneVersionId === re.zoneVersionId;
          const delta = Math.abs(
            le.representedTime.getTime() - re.representedTime.getTime(),
          );
          const coverageCompatible =
            !le.coverageType ||
            !re.coverageType ||
            le.coverageType === re.coverageType;
          const unitsCompatible = !le.unit || !re.unit || le.unit === re.unit;
          const vehicleClassesCompatible = true,
            purposeCompatible = le.purpose === re.purpose;
          const semanticsCompatible =
            sem(le) === sem(re) ||
            ([
              "CANDIDATE_STATE",
              "OCCUPIED_QUANTITY",
              "AVAILABLE_QUANTITY",
            ].includes(sem(le)) &&
              [
                "CANDIDATE_STATE",
                "OCCUPIED_QUANTITY",
                "AVAILABLE_QUANTITY",
              ].includes(sem(re)));
          const hard =
            sameFacility &&
            sameZone &&
            purposeCompatible &&
            semanticsCompatible;
          const outcome = hard
            ? zoneVersionCompatible && coverageCompatible && unitsCompatible
              ? "COMPARABLE"
              : "PARTIALLY_COMPARABLE"
            : "NOT_COMPARABLE";
          const reasons = [
            !sameFacility && "DIFFERENT_FACILITY",
            !sameZone && "DIFFERENT_ZONE",
            !zoneVersionCompatible && "ZONE_VERSION_MISMATCH",
            delta > 60000 && "REPRESENTED_TIME_DISTANCE",
            !coverageCompatible && "COVERAGE_MISMATCH",
            !unitsCompatible && "UNIT_MISMATCH",
            !purposeCompatible && "PURPOSE_MISMATCH",
            !semanticsCompatible && "SEMANTICS_MISMATCH",
          ].filter(Boolean) as string[];
          const c = await tx.comparabilityAssessment.upsert({
            where: {
              contextId_leftResultId_rightResultId: {
                contextId,
                leftResultId,
                rightResultId,
              },
            },
            create: {
              contextId,
              leftResultId,
              rightResultId,
              outcome,
              sameFacility,
              sameZone,
              zoneVersionCompatible,
              representedTimeDeltaMs: BigInt(delta),
              coverageCompatible,
              unitsCompatible,
              vehicleClassesCompatible,
              purposeCompatible,
              semanticsCompatible,
              reasons,
              methodVersion: RELATION_METHOD_VERSION,
              integrityHash: digest({
                contextId,
                leftResultId,
                rightResultId,
                outcome,
                reasons,
              }),
            },
            update: {},
          });
          comparabilities.push(c);
          if (outcome !== "NOT_COMPARABLE") {
            const severity = conflictSeverity(
              le.normalizedValue,
              re.normalizedValue,
            );
            const rel = await tx.conflictRelation.upsert({
              where: {
                contextId_leftEvidenceId_rightEvidenceId: {
                  contextId,
                  leftEvidenceId,
                  rightEvidenceId,
                },
              },
              create: {
                contextId,
                comparabilityId: c.id,
                leftEvidenceId,
                rightEvidenceId,
                severity,
                basis: {
                  candidateStateDistance: severity,
                  representedTimeDeltaMs: delta,
                  coverageCompatible,
                  unitsCompatible,
                } as Prisma.InputJsonValue,
                methodVersion: RELATION_METHOD_VERSION,
                limitations:
                  severity === "UNKNOWN" ? ["NON_CATEGORICAL_COMPARISON"] : [],
                integrityHash: digest({
                  contextId,
                  leftEvidenceId,
                  rightEvidenceId,
                  severity,
                }),
              },
              update: {},
              include: { assessments: true },
            });
            conflicts.push(rel);
          }
          const la = new Set(le.artifactReferences.map((a) => a.artifactId)),
            ra = new Set(re.artifactReferences.map((a) => a.artifactId));
          const shared = [...la].filter((x) => ra.has(x));
          const types: { type: string; confidence: number; basis: unknown }[] =
            [];
          if (shared.length)
            types.push({
              type: "SAME_ARTIFACT",
              confidence: 1,
              basis: { artifactIds: shared },
            });
          if (
            le.producerId === re.producerId &&
            le.observationMode === "CAMERA_SENSOR_EVENT"
          )
            types.push({
              type: "SAME_CAMERA_STREAM",
              confidence: 0.9,
              basis: { producerId: le.producerId },
            });
          if (
            le.producerId === re.producerId &&
            le.observationMode === "MODEL_INFERENCE"
          )
            types.push({
              type: "SAME_MODEL_OUTPUT",
              confidence: 0.9,
              basis: { producerId: le.producerId },
            });
          if (
            le.observationId !== re.observationId &&
            jsonEqual(le.normalizedValue, re.normalizedValue) &&
            delta <= 60000
          )
            types.push({
              type: "DUPLICATE_EQUIVALENT_REPORT",
              confidence: 0.8,
              basis: { deltaMs: delta },
            });
          const exposed = [
            ...le.observation.exposures,
            ...re.observation.exposures,
          ];
          if (
            exposed.some((x: any) =>
              String(x.exposureType).includes("ESTIMATE"),
            )
          )
            types.push({
              type: "ESTIMATE_EXPOSURE",
              confidence: 0.9,
              basis: { exposureRecords: exposed.map((x: any) => x.id) },
            });
          if (
            exposed.some(
              (x: any) =>
                String(x.exposureType).includes("COPIED") ||
                String(x.exposureType).includes("RELAY"),
            )
          )
            types.push({
              type: "COPIED_REPORT",
              confidence: 0.8,
              basis: { exposureRecords: exposed.map((x: any) => x.id) },
            });
          for (const d of types) {
            const groupKey = d.type + ":" + digest(d.basis).slice(0, 16);
            const relation = await tx.dependencyRelation.upsert({
              where: {
                contextId_leftEvidenceId_rightEvidenceId_dependencyType: {
                  contextId,
                  leftEvidenceId,
                  rightEvidenceId,
                  dependencyType: d.type,
                },
              },
              create: {
                contextId,
                leftEvidenceId,
                rightEvidenceId,
                dependencyType: d.type,
                confidence: d.confidence,
                basis: d.basis as Prisma.InputJsonValue,
                sourceRecords: {
                  leftObservationId: le.observationId,
                  rightObservationId: re.observationId,
                } as Prisma.InputJsonValue,
                methodVersion: RELATION_METHOD_VERSION,
                limitations: [],
                informationGroupKey: groupKey,
                integrityHash: digest({
                  contextId,
                  leftEvidenceId,
                  rightEvidenceId,
                  type: d.type,
                  basis: d.basis,
                }),
              },
              update: {},
              include: { assessments: true },
            });
            dependencies.push(relation);
            await tx.outboxEvent.create({
              data: {
                eventType: "DependencyRelationEstablished",
                eventVersion: 1,
                subject: `dependency:${relation.id}`,
                payload: {
                  relationId: relation.id,
                  contextId,
                  type: d.type,
                } as Prisma.InputJsonValue,
                occurredAt: new Date(),
              },
            });
          }
        }
      for (const rel of conflicts as any[])
        await tx.outboxEvent.create({
          data: {
            eventType: "ConflictRelationEstablished",
            eventVersion: 1,
            subject: `conflict:${rel.id}`,
            payload: {
              relationId: rel.id,
              contextId,
              severity: rel.severity,
            } as Prisma.InputJsonValue,
            occurredAt: new Date(),
          },
        });
      return {
        contextId,
        comparabilities,
        conflicts,
        dependencies,
        informationGroupCandidates: [
          ...new Set((dependencies as any[]).map((d) => d.informationGroupKey)),
        ],
      };
    });
  }
  listConflicts(tenantId: string, take = 100) {
    return this.prisma.conflictRelation
      .findMany({ where: { contextId: { in: [] } }, take: 0 })
      .then(
        async () =>
          this.prisma
            .$queryRaw`SELECT cr.* FROM conflict_relation cr JOIN evaluation_context ec ON ec.id=cr.context_id WHERE ec.tenant_id=${tenantId}::uuid ORDER BY cr.established_at DESC, cr.id DESC LIMIT ${Math.min(take, 100)}`,
      );
  }
  getConflict(id: string, tenantId: string) {
    return this.prisma.conflictRelation
      .findFirst({
        where: { id, contextId: { in: [] } },
        include: { assessments: true },
      })
      .then(
        async () =>
          this.prisma
            .$queryRaw`SELECT cr.* FROM conflict_relation cr JOIN evaluation_context ec ON ec.id=cr.context_id WHERE cr.id=${id}::uuid AND ec.tenant_id=${tenantId}::uuid`,
      );
  }
  listDependencies(tenantId: string, take = 100) {
    return this.prisma
      .$queryRaw`SELECT dr.* FROM dependency_relation dr JOIN evaluation_context ec ON ec.id=dr.context_id WHERE ec.tenant_id=${tenantId}::uuid ORDER BY dr.established_at DESC, dr.id DESC LIMIT ${Math.min(take, 100)}`;
  }
  getDependency(id: string, tenantId: string) {
    return this.prisma
      .$queryRaw`SELECT dr.* FROM dependency_relation dr JOIN evaluation_context ec ON ec.id=dr.context_id WHERE dr.id=${id}::uuid AND ec.tenant_id=${tenantId}::uuid`;
  }
  getContextRelations(contextId: string, tenantId: string) {
    return Promise.all([
      this.prisma.evaluationContext.findFirst({
        where: { id: contextId, tenantId },
      }),
      this.prisma.comparabilityAssessment.findMany({
        where: { contextId },
        orderBy: { createdAt: "asc" },
      }),
      this.prisma.conflictRelation.findMany({
        where: { contextId },
        include: { assessments: true },
        orderBy: { establishedAt: "asc" },
      }),
      this.prisma.dependencyRelation.findMany({
        where: { contextId },
        include: { assessments: true },
        orderBy: { establishedAt: "asc" },
      }),
    ]).then(([context, comparabilities, conflicts, dependencies]) => {
      if (!context)
        throw new RelationAnalysisError("Evaluation context not found", 404);
      return { context, comparabilities, conflicts, dependencies };
    });
  }
}
