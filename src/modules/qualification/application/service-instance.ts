import { prisma } from "@/server/db";
import { QualificationService } from "./qualification-service";
export const qualificationService = new QualificationService(prisma);
