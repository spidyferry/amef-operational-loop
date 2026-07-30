import { prisma } from "@/lib/prisma";
export * from "./domain";
export * from "./application";
import { ValidationService } from "./application";
export const validationService = new ValidationService(prisma);
