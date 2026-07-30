import { prisma } from "@/server/db";
import { ContributorService } from "./contributor-service";
export const contributorService = new ContributorService(prisma);
