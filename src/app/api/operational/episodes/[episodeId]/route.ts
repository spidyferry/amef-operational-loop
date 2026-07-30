import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { operationalService } from "@/modules/operational";
export async function GET(
  req: NextRequest,
  { params }: { params: { episodeId: string } },
) {
  return withPermission(req, "trace.read", async (c) => {
    const x = await operationalService.getEpisode(
      params.episodeId,
      c.user.tenantId,
    );
    return x
      ? NextResponse.json(x)
      : NextResponse.json({ error: "Not found" }, { status: 404 });
  });
}
