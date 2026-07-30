import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { replayService } from "@/modules/traceability";
export async function GET(
  r: NextRequest,
  { params }: { params: { replayId: string } },
) {
  return withPermission(r, "replay.execute", async (c) => {
    const x = await replayService.get(params.replayId, c.user.tenantId);
    return x
      ? NextResponse.json(x)
      : NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  });
}
