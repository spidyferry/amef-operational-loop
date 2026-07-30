import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { sufficiencyService, SufficiencyError } from "@/modules/reasoning";
export async function POST(
  req: NextRequest,
  { params }: { params: { episodeId: string } },
) {
  return withPermission(req, "trace.read", async (c) => {
    try {
      return NextResponse.json(
        await sufficiencyService.assess(params.episodeId, c.user.tenantId),
        { status: 201 },
      );
    } catch (e) {
      return NextResponse.json(
        {
          error:
            e instanceof Error ? e.message : "Sufficiency assessment failed",
        },
        { status: e instanceof SufficiencyError ? e.status : 500 },
      );
    }
  });
}
