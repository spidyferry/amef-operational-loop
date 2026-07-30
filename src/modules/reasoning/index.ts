import { prisma } from "@/lib/prisma";
export * from "./domain";
export * from "./application";
import { ReasoningService } from "./application/reasoning-service";
import { SufficiencyService } from "./application/sufficiency-service";
import { OutcomeService } from "./application/outcome-service";
export const reasoningService = new ReasoningService(prisma);
export const sufficiencyService = new SufficiencyService(prisma);
export const outcomeService = new OutcomeService(prisma);
