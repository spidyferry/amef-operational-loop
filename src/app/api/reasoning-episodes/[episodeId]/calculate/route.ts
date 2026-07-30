import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { reasoningService, ReasoningError } from "@/modules/reasoning";
export async function POST(
  req: NextRequest,
  { params }: { params: { episodeId: string } },
) {
  return withPermission(req, "trace.read", async (c) => {
    try {
      return NextResponse.json(
        await reasoningService.calculate(params.episodeId, c.user.tenantId),
      );
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "Reasoning failed" },
        { status: e instanceof ReasoningError ? e.status : 500 },
      );
    }
  });
}
