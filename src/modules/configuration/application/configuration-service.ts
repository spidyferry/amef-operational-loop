import { createHash } from "node:crypto";
import type { Prisma, PrismaClient } from "@prisma/client";
import {
  canonicalJson,
  CONFIGURATION_LIFECYCLES,
  scopePrecedence,
  validateConfiguration,
  type ConfigurationCategory,
  type ConfigurationLifecycle,
  type ResolutionContext,
} from "../domain";

const immutableStatuses = new Set<ConfigurationLifecycle>([
  "APPROVED",
  "SCHEDULED",
  "ACTIVE",
  "SUPERSEDED",
  "ROLLED_BACK",
  "RETIRED",
]);

export class ConfigurationService {
  constructor(private readonly prisma: PrismaClient) {}

  async listItems() {
    return this.prisma.configurationItem.findMany({
      include: { versions: { orderBy: { versionNumber: "desc" } } },
      orderBy: [{ category: "asc" }, { key: "asc" }],
    });
  }

  async createItem(input: {
    key: string;
    category: ConfigurationCategory;
    description?: string;
    dataType: string;
    required?: boolean;
  }) {
    return this.prisma.configurationItem.create({ data: input });
  }

  async createVersion(
    itemId: string,
    input: {
      value: Prisma.InputJsonValue;
      scopeType: string;
      scopeId?: string;
      environment?: string;
      process?: string;
      purpose?: string;
      sourceClass?: string;
      effectiveFrom: Date;
      effectiveUntil?: Date;
      actorId?: string;
    },
  ) {
    const latest = await this.prisma.configurationVersion.aggregate({
      where: { itemId },
      _max: { versionNumber: true },
    });
    return this.prisma.configurationVersion.create({
      data: {
        itemId,
        versionNumber: (latest._max.versionNumber ?? 0) + 1,
        value: input.value,
        status: "DRAFT",
        scopeType: input.scopeType,
        scopeId: input.scopeId,
        environment: input.environment,
        process: input.process,
        purpose: input.purpose,
        sourceClass: input.sourceClass,
        effectiveFrom: input.effectiveFrom,
        effectiveUntil: input.effectiveUntil,
        createdBy: input.actorId,
      },
    });
  }

  async validateVersion(versionId: string) {
    const version = await this.requireVersion(versionId);
    const result = validateConfiguration(
      version.item.category as ConfigurationCategory,
      version.value,
    );
    await this.prisma.configurationVersion.update({
      where: { id: versionId },
      data: {
        validationState: result.valid ? "VALID" : "INVALID",
        validationResult: result as unknown as Prisma.InputJsonValue,
      },
    });
    return result;
  }

  async transition(
    versionId: string,
    action:
      | "submit"
      | "approve"
      | "reject"
      | "schedule"
      | "activate"
      | "rollback"
      | "retire",
    actorId?: string,
    reason?: string,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const version = await tx.configurationVersion.findUnique({
        where: { id: versionId },
        include: { item: true },
      });
      if (!version) throw new Error("Configuration version not found");
      const map: Record<typeof action, ConfigurationLifecycle> = {
        submit: "UNDER_REVIEW",
        approve: "APPROVED",
        reject: "REJECTED",
        schedule: "SCHEDULED",
        activate: "ACTIVE",
        rollback: "ROLLED_BACK",
        retire: "RETIRED",
      };
      const allowed: Record<typeof action, string[]> = {
        submit: ["DRAFT"],
        approve: ["UNDER_REVIEW"],
        reject: ["UNDER_REVIEW"],
        schedule: ["APPROVED"],
        activate: ["APPROVED", "SCHEDULED"],
        rollback: ["ACTIVE", "SUPERSEDED"],
        retire: [
          "APPROVED",
          "SCHEDULED",
          "ACTIVE",
          "SUPERSEDED",
          "ROLLED_BACK",
        ],
      };
      if (!allowed[action].includes(version.status))
        throw new Error(`Cannot ${action} version in ${version.status}`);
      if (["approve", "schedule", "activate"].includes(action)) {
        const result = validateConfiguration(
          version.item.category as ConfigurationCategory,
          version.value,
        );
        if (!result.valid)
          throw new Error(
            `Invalid configuration: ${result.issues.map((i) => i.message).join("; ")}`,
          );
      }
      const now = new Date();
      if (action === "activate") {
        await tx.configurationVersion.updateMany({
          where: {
            itemId: version.itemId,
            scopeType: version.scopeType,
            scopeId: version.scopeId,
            environment: version.environment,
            process: version.process,
            purpose: version.purpose,
            sourceClass: version.sourceClass,
            status: "ACTIVE",
            id: { not: version.id },
          },
          data: {
            status: "SUPERSEDED",
            supersededAt: now,
            effectiveUntil: now,
          },
        });
      }
      const data: Prisma.ConfigurationVersionUpdateInput = {
        status: map[action],
      };
      if (action === "submit") data.submittedAt = now;
      if (action === "approve") {
        data.approvedAt = now;
        data.approvals = {
          create: { approverId: actorId, decision: "APPROVED", reason },
        };
      }
      if (action === "reject") {
        data.rejectedAt = now;
        data.rejectedBy = actorId;
        data.rejectionReason = reason;
        data.approvals = {
          create: { approverId: actorId, decision: "REJECTED", reason },
        };
      }
      if (action === "schedule") data.scheduledAt = now;
      if (action === "activate") {
        data.activatedAt = now;
        data.activations = { create: { activatedAt: now } };
      }
      if (action === "rollback") data.rolledBackAt = now;
      if (action === "retire") data.retiredAt = now;
      return tx.configurationVersion.update({
        where: { id: version.id },
        data,
      });
    });
  }

  async resolve(context: ResolutionContext, keys?: string[]) {
    const at = context.referenceTime;
    const versions = await this.prisma.configurationVersion.findMany({
      where: {
        status: "ACTIVE",
        effectiveFrom: { lte: at },
        OR: [{ effectiveUntil: null }, { effectiveUntil: { gt: at } }],
        ...(keys ? { item: { key: { in: keys } } } : {}),
      },
      include: { item: true },
    });
    const applicable = versions.filter((v) => this.matches(v, context));
    const grouped = new Map<string, typeof applicable>();
    for (const v of applicable)
      grouped.set(v.item.key, [...(grouped.get(v.item.key) ?? []), v]);
    const resolved = [...grouped.entries()]
      .flatMap(([key, candidates]) => {
        const ordered = candidates.sort(
          (a, b) =>
            scopePrecedence[b.scopeType as keyof typeof scopePrecedence] -
              scopePrecedence[a.scopeType as keyof typeof scopePrecedence] ||
            b.versionNumber - a.versionNumber,
        );
        const winner = ordered[0];
        if (!winner) return [];
        return [
          {
            key,
            itemId: winner.itemId,
            versionId: winner.id,
            versionNumber: winner.versionNumber,
            value: winner.value,
            scopeType: winner.scopeType,
            scopeId: winner.scopeId,
            precedence:
              scopePrecedence[winner.scopeType as keyof typeof scopePrecedence],
            effectiveFrom: winner.effectiveFrom,
            effectiveUntil: winner.effectiveUntil,
            resolutionReason: `Most specific applicable ${winner.scopeType} version at ${at.toISOString()}`,
          },
        ];
      })
      .sort((a, b) => a.key.localeCompare(b.key));
    const required = await this.prisma.configurationItem.findMany({
      where: { required: true, ...(keys ? { key: { in: keys } } : {}) },
    });
    const missing = required.filter(
      (i) => !resolved.some((r) => r.itemId === i.id),
    );
    if (missing.length)
      throw new Error(
        `Required configuration unavailable: ${missing.map((i) => i.key).join(", ")}`,
      );
    return resolved;
  }

  async createBundle(
    name: string,
    context: ResolutionContext,
    keys?: string[],
  ) {
    const entries = await this.resolve(context, keys);
    const snapshot = {
      name,
      context: {
        ...context,
        referenceTime: context.referenceTime.toISOString(),
      },
      entries: entries.map((e) => ({
        ...e,
        effectiveFrom: e.effectiveFrom.toISOString(),
        effectiveUntil: e.effectiveUntil?.toISOString() ?? null,
      })),
    };
    const contentHash = createHash("sha256")
      .update(canonicalJson(snapshot))
      .digest("hex");
    return this.prisma.configurationBundle.upsert({
      where: { contentHash },
      update: {},
      create: {
        name,
        status: "FROZEN",
        targetScopeType: context.zoneId
          ? "ZONE"
          : context.facilityId
            ? "FACILITY"
            : context.tenantId
              ? "TENANT"
              : "GLOBAL",
        targetScopeId: context.zoneId ?? context.facilityId ?? context.tenantId,
        process: context.process,
        purpose: context.purpose,
        referenceTime: context.referenceTime,
        environment: context.environment,
        resolutionOrder: entries.map((e) => ({
          key: e.key,
          precedence: e.precedence,
        })) as Prisma.InputJsonValue,
        contentHash,
        entries: {
          create: entries.map((e) => ({
            versionId: e.versionId,
            itemKey: e.key,
            scopeType: e.scopeType,
            precedence: e.precedence,
            resolutionReason: e.resolutionReason,
            effectiveFrom: e.effectiveFrom,
            effectiveUntil: e.effectiveUntil,
            valueSnapshot: e.value as Prisma.InputJsonValue,
          })),
        },
      },
      include: {
        entries: { orderBy: [{ precedence: "asc" }, { itemKey: "asc" }] },
      },
    });
  }

  async getBundle(id: string) {
    return this.prisma.configurationBundle.findUnique({
      where: { id },
      include: {
        entries: { orderBy: [{ precedence: "asc" }, { itemKey: "asc" }] },
      },
    });
  }
  assertMutable(status: string) {
    if (immutableStatuses.has(status as ConfigurationLifecycle))
      throw new Error(`Configuration version ${status} is immutable`);
  }
  private async requireVersion(id: string) {
    const v = await this.prisma.configurationVersion.findUnique({
      where: { id },
      include: { item: true },
    });
    if (!v) throw new Error("Configuration version not found");
    return v;
  }
  private matches(
    v: {
      scopeType: string;
      scopeId: string | null;
      environment: string | null;
      process: string | null;
      purpose: string | null;
      sourceClass: string | null;
    },
    c: ResolutionContext,
  ) {
    switch (v.scopeType) {
      case "GLOBAL":
        return true;
      case "TENANT":
        return v.scopeId === c.tenantId;
      case "ENVIRONMENT":
        return (v.environment ?? v.scopeId) === c.environment;
      case "FACILITY":
        return v.scopeId === c.facilityId;
      case "ZONE":
        return v.scopeId === c.zoneId;
      case "PROCESS":
        return (v.process ?? v.scopeId) === c.process;
      case "PURPOSE":
        return (v.purpose ?? v.scopeId) === c.purpose;
      case "SOURCE_CLASS":
        return (v.sourceClass ?? v.scopeId) === c.sourceClass;
      default:
        return false;
    }
  }
}
