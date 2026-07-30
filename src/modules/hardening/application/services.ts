import { prisma } from "@/lib/prisma";
import { hash } from "./runtime";
export async function securityStatus() {
  return {
    passwordHashing: "bcrypt",
    sessionCookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
    csp: true,
    rateLimiting: "application-backed",
    secretFilesSupported: true,
    productionDefaultsAllowed: false,
  };
}
export async function privacyStatus() {
  return {
    publicFiltering: true,
    preciseLocation: "restricted and minimized",
    artifactBucket: "private",
    dataSubjectWorkflow: true,
    classifications: [
      "PUBLIC",
      "INTERNAL",
      "CONFIDENTIAL",
      "RESTRICTED_PERSONAL",
      "RESTRICTED_SECURITY",
      "RESEARCH_CONTROLLED",
    ],
  };
}
export async function diagnostics() {
  let db = "unavailable";
  try {
    await prisma.$queryRaw`SELECT 1`;
    db = "available";
  } catch {}
  return {
    status: db === "available" ? "DEGRADED" : "UNHEALTHY",
    database: db,
    node: process.version,
    release: process.env.APP_VERSION ?? "development",
    migrationLevel: process.env.MIGRATION_LEVEL ?? "unknown",
    timestamp: new Date().toISOString(),
  };
}
export async function createRelease(
  input: any,
  actorId: string,
  tenantId: string,
) {
  const contentHash = hash(input);
  return prisma.releaseBaseline.create({
    data: {
      tenantId,
      semanticVersion: input.semanticVersion,
      sourceRevision: input.sourceRevision,
      environment: input.environment,
      status: "DRAFT",
      packageLockHash: process.env.PACKAGE_LOCK_HASH ?? "UNVERIFIED",
      schemaVersion: "p31",
      apiSchemaVersion: "v1",
      datasetSchemaVersion: "v1",
      contentHash,
      createdBy: actorId,
      components: {
        create: input.components.map((c: any) => ({
          componentType: c.type,
          componentIdentity: c.identity,
          integrityHash: c.integrityHash,
        })),
      },
    },
  });
}
