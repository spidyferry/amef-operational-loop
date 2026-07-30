import { prisma } from "@/server/db";
import { checkMinioHealth } from "@/server/minio";
import { parseEnv } from "@/server/env";

export type ReadinessStatus = "ready" | "unready";

export interface ReadinessResult {
  status: ReadinessStatus;
  checks: {
    database: boolean;
    minio: boolean;
    env: boolean;
  };
  timestamp: string;
}

export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}

export async function checkReadiness(): Promise<ReadinessResult> {
  let envOk = true;
  try {
    parseEnv();
  } catch {
    envOk = false;
  }

  const [database, minio] = await Promise.all([
    checkDatabaseHealth(),
    checkMinioHealth(),
  ]);

  const allOk = database && minio && envOk;

  return {
    status: allOk ? "ready" : "unready",
    checks: {
      database,
      minio,
      env: envOk,
    },
    timestamp: new Date().toISOString(),
  };
}
