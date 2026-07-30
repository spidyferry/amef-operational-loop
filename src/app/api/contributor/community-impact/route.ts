import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { rewardService } from "@/modules/rewards";
export async function GET(req: NextRequest) {
  return withPermission(req, "reward.read.own", async (c) =>
    NextResponse.json(
      (await rewardService.impact(c.user.tenantId, c.user.id)) ?? {},
    ),
  );
}
