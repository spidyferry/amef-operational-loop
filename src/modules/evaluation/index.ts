import { prisma } from "@/lib/prisma";
export * from "./domain";
export * from "./application";
import { EvaluationService } from "./application/evaluation-service";
export const evaluationService = new EvaluationService(prisma);
