import { prisma } from "@/lib/prisma";
export * from "./domain";
export * from "./application";
import {
  TraceService,
  ReplayService,
  AuditIntegrityService,
  HistoricalStatusService,
} from "./application";
export const traceService = new TraceService(prisma);
export const replayService = new ReplayService(prisma);
export const auditIntegrityService = new AuditIntegrityService(prisma);
export const historicalStatusService = new HistoricalStatusService(prisma);
