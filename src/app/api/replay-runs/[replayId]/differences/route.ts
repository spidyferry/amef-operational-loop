import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { replayService } from "@/modules/traceability";
export async function GET(
  r: NextRequest,
  { params }: { params: { replayId: string } },
) {
  return withPermission(r, "replay.execute", async (c) => {
    const x: any = await replayService.get(params.replayId, c.user.tenantId);
    return NextResponse.json(x?.differences ?? null);
  });
}
