import { prisma } from "@/lib/prisma";
export * from "./domain";
export * from "./application/relation-analysis-service";
import { RelationAnalysisService } from "./application/relation-analysis-service";
export const relationAnalysisService = new RelationAnalysisService(prisma);
