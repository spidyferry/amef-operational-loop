import { prisma } from "@/lib/prisma";
export * from "./application/operational-service";
import { OperationalService } from "./application/operational-service";
export const operationalService = new OperationalService(prisma);
