import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { relationAnalysisService } from "@/modules/evaluation-relations";
export async function GET(
  req: NextRequest,
  { params }: { params: { relationId: string } },
) {
  return withPermission(req, "trace.read", async (ctx) =>
    NextResponse.json(
      await relationAnalysisService.getDependency(
        params.relationId,
        ctx.user.tenantId,
      ),
    ),
  );
}
