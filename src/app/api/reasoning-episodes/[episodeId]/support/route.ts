import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { reasoningService } from "@/modules/reasoning";
export async function GET(
  req: NextRequest,
  { params }: { params: { episodeId: string } },
) {
  return withPermission(req, "trace.read", async (c) => {
    const x = await reasoningService.get(params.episodeId, c.user.tenantId);
    return x
      ? NextResponse.json({
          aggregate: x.aggregateSupports,
          normalized: x.normalizedSupports,
          diagnostics: x.diagnostics,
        })
      : NextResponse.json({ error: "Not found" }, { status: 404 });
  });
}
