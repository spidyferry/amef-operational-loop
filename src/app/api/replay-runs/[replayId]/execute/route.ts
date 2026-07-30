import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { replayService } from "@/modules/traceability";
export async function POST(
  r: NextRequest,
  { params }: { params: { replayId: string } },
) {
  return withPermission(r, "replay.execute", async (c) =>
    NextResponse.json(
      await replayService.execute(params.replayId, c.user.tenantId),
    ),
  );
}
