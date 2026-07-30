import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { rewardService } from "@/modules/rewards";
export async function POST(
  req: NextRequest,
  { params }: { params: { rewardId: string } },
) {
  return withPermission(req, "reward.manage", async (c) => {
    const b = await req.json();
    return NextResponse.json(
      await rewardService.adjust(
        params.rewardId,
        Number(b.delta),
        String(b.reason),
        { tenantId: c.user.tenantId, actorUserId: c.user.id },
      ),
    );
  });
}
