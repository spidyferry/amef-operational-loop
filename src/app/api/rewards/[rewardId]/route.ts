import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { rewardService } from "@/modules/rewards";
export async function GET(
  req: NextRequest,
  { params }: { params: { rewardId: string } },
) {
  return withPermission(req, "reward.manage", async (c) => {
    const x = await rewardService.reward(params.rewardId, c.user.tenantId);
    return x
      ? NextResponse.json(x)
      : NextResponse.json({ error: "Not found" }, { status: 404 });
  });
}
