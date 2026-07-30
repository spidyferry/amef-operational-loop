import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { learningService } from "@/modules/learning";
export async function GET(
  req: NextRequest,
  { params }: { params: { episodeId: string } },
) {
  return withPermission(req, "learning.execute", async (c) =>
    NextResponse.json(
      await learningService.eligibility(params.episodeId, c.user.tenantId),
    ),
  );
}
