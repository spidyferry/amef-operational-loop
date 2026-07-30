import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { rewardService } from "@/modules/rewards";
export async function POST(req: NextRequest) {
  return withPermission(req, "reward.manage", async (c) =>
    NextResponse.json(
      await rewardService.assess(await req.json(), {
        tenantId: c.user.tenantId,
        actorUserId: c.user.id,
      }),
      { status: 201 },
    ),
  );
}
