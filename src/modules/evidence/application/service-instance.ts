import { prisma } from "@/lib/prisma";
import { EvidenceRepository } from "./evidence-repository";
export const evidenceRepository = new EvidenceRepository(prisma);
