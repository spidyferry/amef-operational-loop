import { prisma } from "@/server/db";
import { PublicationService } from "./application";
export * from "./application";
export const publicationService = new PublicationService(prisma);
