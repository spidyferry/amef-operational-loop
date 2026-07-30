import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { validationService } from "@/modules/validation";
export async function GET(
  req: NextRequest,
  { params }: { params: { estimateId: string } },
) {
  return withPermission(req, "trace.read", async (ctx) =>
    NextResponse.json(
      await validationService.forEstimate(params.estimateId, ctx.user.tenantId),
    ),
  );
}
