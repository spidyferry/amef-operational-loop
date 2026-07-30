import { prisma } from "@/server/db";
import { HumanTaskService } from "./human-task-service";
export const humanTaskService = new HumanTaskService(prisma);
