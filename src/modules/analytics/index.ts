import { prisma } from "@/lib/prisma";
import { AnalyticsService } from "./application/analytics-service";
export const analyticsService = new AnalyticsService(prisma);
export * from "./domain/analytics-domain";
