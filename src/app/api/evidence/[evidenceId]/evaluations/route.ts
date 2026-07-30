import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { evaluationService } from "@/modules/evaluation";
export async function GET(
  req: NextRequest,
  { params }: { params: { evidenceId: string } },
) {
  return withPermission(req, "trace.read", async (ctx) =>
    NextResponse.json(
      await evaluationService.byEvidence(params.evidenceId, ctx.user.tenantId),
    ),
  );
}
