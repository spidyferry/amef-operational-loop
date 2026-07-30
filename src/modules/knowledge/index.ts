import { prisma } from "@/server/db/prisma";
import { KnowledgeService } from "./application/knowledge-service";
export const knowledgeService = new KnowledgeService(prisma);
export * from "./application/knowledge-service";
export * from "./domain";
