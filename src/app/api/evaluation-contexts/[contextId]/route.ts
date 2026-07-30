import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { evaluationService } from "@/modules/evaluation";
export async function GET(
  req: NextRequest,
  { params }: { params: { contextId: string } },
) {
  return withPermission(req, "trace.read", async (ctx) => {
    const v = await evaluationService.getContext(
      params.contextId,
      ctx.user.tenantId,
    );
    return v
      ? NextResponse.json(v)
      : NextResponse.json({ error: "Not found" }, { status: 404 });
  });
}
