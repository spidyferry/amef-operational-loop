import { prisma } from "@/lib/prisma";
export * from "./domain";
export * from "./application";
export const rewardService =
  new (require("./application/reward-service").RewardService)(prisma);
