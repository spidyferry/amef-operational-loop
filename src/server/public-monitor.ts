import "server-only";
import { prisma } from "@/server/db";
import { PublicMonitorService } from "@/modules/publication/application/public-monitor-service";
export const publicMonitorService = new PublicMonitorService(prisma);
