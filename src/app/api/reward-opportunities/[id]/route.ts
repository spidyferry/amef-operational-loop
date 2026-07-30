import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { rewardService } from "@/modules/rewards";
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  return withPermission(req, "reward.read.own", async (c) => {
    const x = await rewardService.opportunity(params.id, c.user.tenantId);
    return x
      ? NextResponse.json(x)
      : NextResponse.json({ error: "Not found" }, { status: 404 });
  });
}
