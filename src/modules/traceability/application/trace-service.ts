import { integrityHash } from "../domain/trace-domain";

type PrismaLike = any;
type NodeInput = {
  type: string;
  id: string;
  representation: string;
  authoritative?: boolean;
  hash?: string | null;
  occurredAt?: Date | null;
  metadata?: unknown;
};
type EdgeInput = {
  from: string;
  to: string;
  type: string;
  authoritative?: boolean;
  metadata?: unknown;
};

export class TraceService {
  constructor(private readonly db: PrismaLike) {}

  private async node(tenantId: string, input: NodeInput) {
    return this.db.traceNode.upsert({
      where: {
        tenantId_nodeType_resourceId: {
          tenantId,
          nodeType: input.type,
          resourceId: input.id,
        },
      },
      update: {
        representationType: input.representation,
        authoritative: input.authoritative ?? true,
        integrityHash: input.hash ?? undefined,
        occurredAt: input.occurredAt ?? undefined,
        metadata: input.metadata ?? undefined,
      },
      create: {
        tenantId,
        nodeType: input.type,
        resourceId: input.id,
        representationType: input.representation,
        authoritative: input.authoritative ?? true,
        integrityHash: input.hash ?? undefined,
        occurredAt: input.occurredAt ?? undefined,
        metadata: input.metadata ?? undefined,
      },
    });
  }
  private async edge(
    tenantId: string,
    fromNodeId: string,
    toNodeId: string,
    type: string,
    metadata?: unknown,
  ) {
    return this.db.traceEdge.upsert({
      where: {
        tenantId_fromNodeId_toNodeId_edgeType: {
          tenantId,
          fromNodeId,
          toNodeId,
          edgeType: type,
        },
      },
      update: { metadata: metadata ?? undefined },
      create: {
        tenantId,
        fromNodeId,
        toNodeId,
        edgeType: type,
        metadata: metadata ?? undefined,
      },
    });
  }

  async project(resourceType: string, resourceId: string, tenantId: string) {
    const nodes: any[] = [];
    const edges: any[] = [];
    const issues: string[] = [];
    const add = async (i: NodeInput) => {
      const n = await this.node(tenantId, i);
      nodes.push(n);
      return n;
    };
    const link = async (a: any, b: any, t: string, m?: unknown) => {
      const e = await this.edge(tenantId, a.id, b.id, t, m);
      edges.push(e);
    };
    try {
      if (resourceType === "current-status") {
        const p = await this.db.currentStatusProjection.findFirst({
          where: { tenantId, OR: [{ id: resourceId }, { zoneId: resourceId }] },
        });
        if (!p) throw new Error("CURRENT_STATUS_NOT_FOUND");
        const pn = await add({
          type: "Current Status Projection",
          id: p.id,
          representation: "Projection",
          authoritative: true,
          occurredAt: p.projectedAt,
          metadata: { zoneId: p.zoneId, outcomeType: p.canonicalOutcomeType },
        });
        if (!p.sourcePublicationId)
          issues.push("CURRENT_STATUS_MISSING_PUBLICATION_REFERENCE");
        else {
          const pub = await this.db.publicationRecord.findFirst({
            where: { id: p.sourcePublicationId, tenantId },
          });
          if (pub) {
            const n = await add({
              type: "Publication Record",
              id: pub.id,
              representation: "Supporting Publication",
              occurredAt: pub.publishedAt,
              hash: pub.integrityHash,
            });
            await link(n, pn, "PUBLISHED_AS");
            await this.expandOutcome(
              pub.sourceOutcomeType,
              pub.sourceOutcomeId,
              tenantId,
              n,
              add,
              link,
              issues,
            );
          } else issues.push("PUBLICATION_RECORD_NOT_FOUND");
        }
      } else if (
        resourceType === "estimate" ||
        resourceType === "safe-abstention"
      ) {
        const root = await add({
          type: resourceType === "estimate" ? "Estimate" : "Safe Abstention",
          id: resourceId,
          representation: "AMEF Outcome",
        });
        await this.expandOutcome(
          resourceType === "estimate" ? "ESTIMATE" : "SAFE_ABSTENTION",
          resourceId,
          tenantId,
          root,
          add,
          link,
          issues,
        );
      } else if (resourceType === "knowledge-version") {
        const k = await this.db.knowledgeVersion.findFirst({
          where: { id: resourceId, tenantId },
        });
        if (!k) throw new Error("KNOWLEDGE_VERSION_NOT_FOUND");
        const kn = await add({
          type: "Knowledge Version",
          id: k.id,
          representation: "Knowledge",
          hash: k.integrityHash,
          metadata: { lifecycle: k.lifecycle },
        });
        if (k.sourceLearningEpisodeId) {
          const l = await this.db.learningEpisode.findFirst({
            where: { id: k.sourceLearningEpisodeId, tenantId },
          });
          if (l) {
            const ln = await add({
              type: "Learning Episode",
              id: l.id,
              representation: "AMEF Process",
            });
            await link(ln, kn, "LEARNED_FROM");
          } else issues.push("LEARNING_LINEAGE_NOT_FOUND");
        } else if (!k.knowledgeImportId)
          issues.push("KNOWLEDGE_MISSING_LEARNING_OR_IMPORT_LINEAGE");
      } else if (resourceType === "model-version") {
        const m = await this.db.modelVersion.findFirst({
          where: { id: resourceId, tenantId },
        });
        if (!m) throw new Error("MODEL_VERSION_NOT_FOUND");
        const mn = await add({
          type: "Model Version",
          id: m.id,
          representation: "External Model Version",
          hash: m.immutablePayloadHash,
          metadata: { lifecycle: m.lifecycle },
        });
        if (m.datasetVersionId) {
          const d = await this.db.datasetVersion.findUnique({
            where: { id: m.datasetVersionId },
          });
          if (d) {
            const dn = await add({
              type: "Dataset Version",
              id: d.id,
              representation: "External Dataset",
              hash: d.contentHash,
            });
            await link(dn, mn, "DERIVED_FROM");
          } else issues.push("MODEL_DATASET_VERSION_NOT_FOUND");
        } else issues.push("MODEL_MISSING_DATASET_LINEAGE");
      } else {
        const n = await add({
          type: resourceType,
          id: resourceId,
          representation: "Unknown",
          authoritative: false,
        });
        issues.push(`UNSUPPORTED_ROOT_TYPE:${resourceType}`);
        void n;
      }
      const graphHash = integrityHash({
        nodes: nodes.map((n) => [n.nodeType, n.resourceId, n.integrityHash]),
        edges: edges.map((e) => [e.fromNodeId, e.toNodeId, e.edgeType]),
        issues,
      });
      const projection = await this.db.traceGraphProjection.upsert({
        where: {
          tenantId_rootType_rootId: {
            tenantId,
            rootType: resourceType,
            rootId: resourceId,
          },
        },
        update: {
          status: issues.length ? "PARTIAL" : "READY",
          nodeCount: nodes.length,
          edgeCount: edges.length,
          conformanceIssues: issues,
          projectionHash: graphHash,
          projectedAt: new Date(),
        },
        create: {
          tenantId,
          rootType: resourceType,
          rootId: resourceId,
          status: issues.length ? "PARTIAL" : "READY",
          nodeCount: nodes.length,
          edgeCount: edges.length,
          conformanceIssues: issues,
          projectionHash: graphHash,
        },
      });
      return { projection, nodes, edges, conformanceIssues: issues };
    } catch (error) {
      await this.db.traceProjectionFailure.create({
        data: {
          tenantId,
          rootType: resourceType,
          rootId: resourceId,
          code: "TRACE_PROJECTION_FAILED",
          sanitizedMessage:
            error instanceof Error ? error.message : "Trace projection failed",
          retryable: true,
        },
      });
      throw error;
    }
  }

  private async expandOutcome(
    type: string,
    id: string,
    tenantId: string,
    outcomeNode: any,
    add: any,
    link: any,
    issues: string[],
  ) {
    const estimate =
      type === "ESTIMATE"
        ? await this.db.estimate.findFirst({ where: { id, tenantId } })
        : null;
    const abstention =
      type === "SAFE_ABSTENTION"
        ? await this.db.safeAbstention.findFirst({ where: { id, tenantId } })
        : null;
    const outcome = estimate ?? abstention;
    if (!outcome) {
      issues.push("SOURCE_OUTCOME_NOT_FOUND");
      return;
    }
    if (outcomeNode.resourceId !== outcome.id) {
      const on = await add({
        type: estimate ? "Estimate" : "Safe Abstention",
        id: outcome.id,
        representation: "AMEF Outcome",
        hash: outcome.integrityHash,
        occurredAt: outcome.producedAt,
      });
      await link(on, outcomeNode, "PUBLISHED_AS");
      outcomeNode = on;
    }
    const episode = await this.db.reasoningEpisode.findFirst({
      where: { id: outcome.reasoningEpisodeId, tenantId },
      include: {
        basisSnapshot: true,
        memberships: {
          include: {
            evidence: {
              include: {
                qualificationRecord: { include: { observation: true } },
              },
            },
            evaluationResult: true,
          },
        },
        contributions: true,
        sufficiencyResult: true,
      },
    });
    if (!episode) {
      issues.push("REASONING_EPISODE_NOT_FOUND");
      return;
    }
    const rn = await add({
      type: "Reasoning Episode",
      id: episode.id,
      representation: "AMEF Process",
      occurredAt: episode.calculatedAt,
      metadata: {
        referenceTime: episode.referenceTime,
        methodVersion: episode.methodVersion,
      },
    });
    await link(rn, outcomeNode, "PRODUCED_BY");
    const cn = await add({
      type: "Configuration Bundle",
      id: episode.configurationBundleId,
      representation: "Configuration",
    });
    await link(cn, rn, "USES_CONFIGURATION");
    if (episode.sufficiencyResult) {
      const sn = await add({
        type: "Sufficiency Result",
        id: episode.sufficiencyResult.id,
        representation: "Supporting Result",
        metadata: { outcome: episode.sufficiencyResult.outcome },
      });
      await link(sn, rn, "ESTABLISHED_BY");
    } else issues.push("SUFFICIENCY_RESULT_MISSING");
    if (!episode.basisSnapshot) issues.push("FROZEN_REASONING_BASIS_MISSING");
    for (const membership of episode.memberships) {
      const ev = membership.evidence;
      const en = await add({
        type: "Evidence",
        id: ev.id,
        representation: "Evidence",
        hash: ev.integrityHash,
      });
      await link(
        en,
        rn,
        membership.membership === "INCLUDED" ? "INCLUDED_IN" : "EXCLUDED_FROM",
      );
      if (membership.evaluationResult) {
        const evn = await add({
          type: "Evaluation Result",
          id: membership.evaluationResult.id,
          representation: "Supporting Result",
          hash: membership.evaluationResult.integrityHash,
        });
        await link(en, evn, "EVALUATED_IN");
        await link(evn, rn, "CONTRIBUTED_TO");
      }
      if (ev.qualificationRecord) {
        const qn = await add({
          type: "Qualification Record",
          id: ev.qualificationRecord.id,
          representation: "Supporting Result",
          hash: ev.qualificationRecord.integrityHash,
        });
        await link(qn, en, "QUALIFIED_FROM");
        if (ev.qualificationRecord.observation) {
          const o = ev.qualificationRecord.observation;
          const on = await add({
            type: "Observation",
            id: o.id,
            representation: "Observation",
            hash: o.integrityHash,
            occurredAt: o.submittedTime,
          });
          await link(on, qn, "QUALIFIED_FROM");
        }
      } else issues.push(`EVIDENCE_MISSING_QUALIFICATION:${ev.id}`);
    }
    for (const c of episode.contributions) {
      const n = await add({
        type: "Effective Contribution",
        id: c.id,
        representation: "Supporting Result",
      });
      await link(n, rn, "CONTRIBUTED_TO");
    }
  }

  async get(
    resourceType: string,
    resourceId: string,
    tenantId: string,
    direction: "all" | "upstream" | "downstream" = "all",
  ) {
    const graph = await this.project(resourceType, resourceId, tenantId);
    if (direction === "all") return graph;
    const root =
      graph.nodes.find((n: any) => n.resourceId === resourceId) ??
      graph.nodes[0];
    const edgeIds = new Set(
      graph.edges
        .filter((e: any) =>
          direction === "upstream"
            ? e.toNodeId === root.id
            : e.fromNodeId === root.id,
        )
        .flatMap((e: any) => [e.fromNodeId, e.toNodeId]),
    );
    return {
      ...graph,
      nodes: graph.nodes.filter(
        (n: any) => edgeIds.has(n.id) || n.id === root.id,
      ),
      edges: graph.edges.filter(
        (e: any) => edgeIds.has(e.fromNodeId) && edgeIds.has(e.toNodeId),
      ),
    };
  }
  async createExport(input: any, ctx: { tenantId: string; userId: string }) {
    const graph = await this.project(
      input.resourceType,
      input.resourceId,
      ctx.tenantId,
    );
    const manifest = {
      schemaVersion: "parkease-trace-v1",
      root: { type: input.resourceType, id: input.resourceId },
      nodes: graph.nodes.map((n: any) => ({
        type: n.nodeType,
        id: n.resourceId,
        authoritative: n.authoritative,
        integrityHash: n.integrityHash,
      })),
      edges: graph.edges.map((e: any) => ({
        from: e.fromNodeId,
        to: e.toNodeId,
        type: e.edgeType,
      })),
      conformanceIssues: graph.conformanceIssues,
      privacyClassification: input.privacyClassification ?? "RESTRICTED",
      generatedAt: new Date().toISOString(),
    };
    return this.db.traceExport.create({
      data: {
        tenantId: ctx.tenantId,
        rootType: input.resourceType,
        rootId: input.resourceId,
        format: input.format ?? "JSON",
        privacyClassification: manifest.privacyClassification,
        status: "COMPLETED",
        manifest,
        contentHash: integrityHash(manifest),
        requestedBy: ctx.userId,
        completedAt: new Date(),
      },
    });
  }
}
