import { prisma } from "@/lib/prisma";
import { ConformanceService } from "./application/conformance-service";
export const conformanceService = new ConformanceService(prisma);
export * from "./domain/conformance-domain";
