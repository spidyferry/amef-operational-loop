import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { relationAnalysisService } from "@/modules/evaluation-relations";
export async function POST(
  req: NextRequest,
  { params }: { params: { contextId: string } },
) {
  return withPermission(req, "trace.read", async (ctx) => {
    try {
      return NextResponse.json(
        await relationAnalysisService.analyse(
          params.contextId,
          ctx.user.tenantId,
        ),
      );
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "Relation analysis failed" },
        { status: (e as any)?.status ?? 500 },
      );
    }
  });
}
