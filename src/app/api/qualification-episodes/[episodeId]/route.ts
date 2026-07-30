import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { qualificationService } from "@/modules/qualification";
export const dynamic = "force-dynamic";
export async function GET(
  req: NextRequest,
  { params }: { params: { episodeId: string } },
) {
  return withPermission(req, "trace.read", async (ctx) => {
    const row = await qualificationService.getEpisode(
      params.episodeId,
      ctx.user.tenantId,
    );
    return row
      ? NextResponse.json({ episode: row })
      : NextResponse.json({ error: "Not found" }, { status: 404 });
  });
}
