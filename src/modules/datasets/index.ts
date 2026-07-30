import { prisma } from "@/lib/prisma";
import { DatasetService } from "./application";
export const datasetService = new DatasetService(prisma);
export * from "./domain";
export * from "./application";
