import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { learningService } from "@/modules/learning";
export async function POST(
  req: NextRequest,
  { params }: { params: { episodeId: string } },
) {
  return withPermission(req, "learning.execute", async (c) =>
    NextResponse.json(
      await learningService.assessEligibility(params.episodeId, {
        tenantId: c.user.tenantId,
        actorUserId: c.user.id,
        correlationId: c.correlationId,
      }),
    ),
  );
}
