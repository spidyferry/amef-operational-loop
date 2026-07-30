import { prisma } from "@/server/db";
import { TechnicalIntakeService } from "./technical-intake-service";
export const technicalIntakeService = new TechnicalIntakeService(prisma);
