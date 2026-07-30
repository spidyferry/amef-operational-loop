import { createHash } from "node:crypto";
import { Prisma, PrismaClient } from "@prisma/client";
import { assessMultiSource, SufficiencyPolicy } from "../domain/sufficiency";

const METHOD = "amef-sufficiency-v1";
const hash = (x: unknown) =>
  createHash("sha256").update(JSON.stringify(x)).digest("hex");
export class SufficiencyError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

export class SufficiencyService {
  constructor(private prisma: PrismaClient) {}
  async assess(episodeId: string, tenantId: string) {
    const existing = await this.prisma.sufficiencyResult.findFirst({
      where: { episodeId, episode: { tenantId } },
      include: {
        criteria: true,
        reasons: true,
        singleSourceFallback: true,
        technicalFailure: true,
      },
    });
    if (existing) return existing;
    return this.prisma.$transaction(async (tx) => {
      const ep = await tx.reasoningEpisode.findFirst({
        where: { id: episodeId, tenantId },
        include: {
          configurationBundle: { include: { entries: true } },
          basisSnapshot: true,
          memberships: {
            where: { membership: { not: "EXCLUDED" } },
            include: {
              evidence: { include: { producer: true } },
              evaluationResult: true,
            },
          },
          dependencyGroups: true,
          contributions: true,
          normalizedSupports: true,
          diagnostics: true,
        },
      });
      if (!ep) throw new SufficiencyError("Reasoning Episode not found", 404);
      if (ep.status !== "ASSESSING_SUFFICIENCY")
        throw new SufficiencyError(
          "Reasoning calculations must complete before sufficiency",
          409,
        );
      const cfg = ep.configurationBundle.entries.find(
        (e) => e.itemKey === "sufficiency.policy",
      );
      if (!cfg) {
        const result = await tx.sufficiencyResult.create({
          data: {
            episodeId,
            outcome: "SUFFICIENCY_TECHNICAL_FAILURE",
            assessmentPath: "TECHNICAL_FAILURE",
            totalContribution: 0,
            effectiveGroupCount: 0,
            adequateZoneCoverage: false,
            hardFail: false,
            limitations: [],
            methodVersion: METHOD,
            integrityHash: hash({
              episodeId,
              code: "REQUIRED_CONFIGURATION_UNAVAILABLE",
            }),
            technicalFailure: {
              create: {
                code: "REQUIRED_CONFIGURATION_UNAVAILABLE",
                message:
                  "sufficiency.policy is absent from the frozen Configuration Bundle",
              },
            },
            reasons: { create: { code: "EVIDENCE_BASIS_INCOMPLETE" } },
          },
          include: { technicalFailure: true, reasons: true, criteria: true },
        });
        await tx.outboxEvent.create({
          data: {
            eventType: "SufficiencyAssessed",
            eventVersion: 1,
            subject: `reasoning:${episodeId}`,
            payload: {
              episodeId,
              resultId: result.id,
              outcome: result.outcome,
            },
            occurredAt: new Date(),
          },
        });
        return result;
      }
      const policy = cfg.valueSnapshot as unknown as SufficiencyPolicy;
      const total = ep.contributions.reduce(
        (a, c) => a + Number(c.finalValue),
        0,
      );
      const normalized = Object.fromEntries(
        ep.normalizedSupports.map((s) => [s.state, Number(s.value)]),
      );
      const sorted = Object.values(normalized).sort((a, b) => b - a);
      const top = sorted[0];
      const diag = (code: string) =>
        ep.diagnostics.find((d) => d.code === code)?.value as any;
      const entropy =
        diag("NORMALIZED_ENTROPY") === null ||
        diag("NORMALIZED_ENTROPY") === undefined
          ? undefined
          : Number(diag("NORMALIZED_ENTROPY"));
      const margin =
        diag("SUPPORT_MARGIN") === null || diag("SUPPORT_MARGIN") === undefined
          ? undefined
          : Number(diag("SUPPORT_MARGIN"));
      const coverage = ep.memberships.length
        ? Math.min(
            ...ep.memberships.map((m) =>
              Number(m.evaluationResult?.coverageFraction ?? 1),
            ),
          )
        : 0;
      const severe = ep.memberships.some((m) =>
        (m.evaluationResult?.reasons ?? []).includes("CONFLICT_SEVERE"),
      );
      const capacityMissing = ep.diagnostics.some(
        (d) => d.code === "CAPACITY_UNAVAILABLE",
      );
      const metrics = {
        currentEvidenceCount: ep.memberships.length,
        totalContribution: total,
        groupCount: ep.dependencyGroups.length,
        topStateSupport: top,
        margin,
        entropy,
        zoneCoverage: coverage,
        severeConflict: severe,
        capacityMissing,
        basisComplete:
          !!ep.basisSnapshot &&
          ep.memberships.every((m) => !!m.evaluationResult),
      };
      const multi = assessMultiSource(metrics, policy);
      let path = "MULTI_SOURCE",
        passed = multi.passed,
        limitations: string[] = [];
      let fallback: any = null;
      if (
        !passed &&
        ep.dependencyGroups.length === 1 &&
        ep.memberships.length === 1
      ) {
        const m = ep.memberships[0];
        if (!m)
          throw new SufficiencyError("Evidence membership unavailable", 422);
        const producerClass = m.evidence.producer.producerType;
        const age = Number(m.evaluationResult?.ageMilliseconds ?? 0) / 1000;
        const reliability = Number(
          m.evaluationResult?.contextualReliability ?? 0,
        );
        const approved =
          policy.singleSource.approvedSourceClasses.includes(producerClass);
        const crowd = producerClass === "HUMAN_CROWD";
        const permitted =
          policy.singleSource.enabled &&
          approved &&
          (!crowd || policy.singleSource.crowdOnlyEnabled);
        const fullCoverage = coverage >= 0.999;
        const requirements = [
          age <= policy.singleSource.maxAgeSeconds,
          reliability >= policy.singleSource.minimumContextualReliability,
          (top ?? 0) >= policy.singleSource.minimumTopStateSupport,
          (entropy ?? 1) <= policy.singleSource.maximumEntropy,
          fullCoverage,
          !severe,
        ];
        passed = permitted && requirements.every(Boolean);
        if (passed) {
          path = "SINGLE_SOURCE_FALLBACK";
          limitations = ["SINGLE_SOURCE_ESTIMATE"];
        }
        fallback = {
          permitted,
          passed,
          producerClass,
          ageSeconds: age,
          contextualReliability: reliability,
          topStateSupport: top,
          normalizedEntropy: entropy,
          fullZoneCoverage: fullCoverage,
          severeConflictAbsent: !severe,
          integrityAnomalyAbsent: true,
          reasons: [
            ...(!permitted ? ["SINGLE_SOURCE_FALLBACK_NOT_PERMITTED"] : []),
            ...(!requirements.every(Boolean)
              ? ["SINGLE_SOURCE_REQUIREMENTS_NOT_MET"]
              : []),
          ],
        };
      }
      const reasons = passed
        ? []
        : [...new Set([...multi.reasons, ...(fallback?.reasons ?? [])])];
      const payload = {
        episodeId,
        path,
        metrics,
        reasons,
        limitations,
        configVersionId: cfg.versionId,
      };
      const result = await tx.sufficiencyResult.create({
        data: {
          episodeId,
          outcome: passed ? "SUFFICIENT" : "INSUFFICIENT",
          assessmentPath: path,
          totalContribution: total,
          effectiveGroupCount: ep.dependencyGroups.length,
          topStateSupport: top,
          supportMargin: margin,
          normalizedEntropy: entropy,
          adequateZoneCoverage: coverage >= policy.minimumZoneCoverage,
          hardFail: multi.hardFail,
          limitations,
          methodVersion: METHOD,
          integrityHash: hash(payload),
          criteria: {
            create: multi.criteria.map((c) => ({
              criterionCode: c.code,
              threshold: thresholdFor(c.code, policy) as Prisma.InputJsonValue,
              actualValue: actualFor(c.code, metrics) as Prisma.InputJsonValue,
              passed: c.pass,
              hardFail: c.hard,
              reasonCode: c.pass ? null : c.reason,
              configurationItemKey: cfg.itemKey,
              configurationVersionId: cfg.versionId,
              configurationSnapshot: cfg.valueSnapshot as Prisma.InputJsonValue,
            })),
          },
          reasons: { create: reasons.map((code) => ({ code })) },
          ...(fallback ? { singleSourceFallback: { create: fallback } } : {}),
        },
        include: {
          criteria: true,
          reasons: true,
          singleSourceFallback: true,
          technicalFailure: true,
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: "SufficiencyAssessed",
          eventVersion: 1,
          subject: `reasoning:${episodeId}`,
          payload: {
            episodeId,
            resultId: result.id,
            outcome: result.outcome,
            path,
          },
          occurredAt: new Date(),
        },
      });
      return result;
    });
  }
  get(episodeId: string, tenantId: string) {
    return this.prisma.sufficiencyResult.findFirst({
      where: { episodeId, episode: { tenantId } },
      include: {
        criteria: { orderBy: { criterionCode: "asc" } },
        reasons: true,
        singleSourceFallback: true,
        technicalFailure: true,
      },
    });
  }
}
function thresholdFor(code: string, p: SufficiencyPolicy) {
  return (
    (
      {
        TOTAL_EFFECTIVE_CONTRIBUTION: p.totalEffectiveContribution,
        EFFECTIVE_INFORMATION_GROUPS: p.minimumInformationGroups,
        TOP_STATE_SUPPORT: p.topStateSupport,
        SUPPORT_MARGIN: p.supportMargin,
        NORMALIZED_ENTROPY: p.normalizedEntropyExclusiveUpper,
        ZONE_COVERAGE: p.minimumZoneCoverage,
      } as any
    )[code] ?? true
  );
}
function actualFor(code: string, m: any) {
  return (
    {
      CURRENT_EVIDENCE: m.currentEvidenceCount,
      TOTAL_EFFECTIVE_CONTRIBUTION: m.totalContribution,
      EFFECTIVE_INFORMATION_GROUPS: m.groupCount,
      TOP_STATE_SUPPORT: m.topStateSupport ?? null,
      SUPPORT_MARGIN: m.margin ?? null,
      NORMALIZED_ENTROPY: m.entropy ?? null,
      ZONE_COVERAGE: m.zoneCoverage,
      UNRESOLVED_INTEGRITY: m.severeConflict,
      CAPACITY_AVAILABLE: !m.capacityMissing,
      BASIS_COMPLETE: m.basisComplete,
    } as any
  )[code];
}
