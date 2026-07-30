import { prisma } from "@/lib/prisma";
export * from "./domain";
export * from "./application";
import { QuarantineService } from "./application";
export const quarantineService = new QuarantineService(prisma);
