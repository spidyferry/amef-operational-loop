import { prisma } from "@/lib/prisma";
export * from "./domain";
export * from "./application";
import { LearningService } from "./application";
export const learningService = new LearningService(prisma);
