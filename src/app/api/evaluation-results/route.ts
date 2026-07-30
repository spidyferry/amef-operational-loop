import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { evaluationService } from "@/modules/evaluation";
export async function GET(req: NextRequest) {
  return withPermission(req, "trace.read", async (ctx) =>
    NextResponse.json(
      await evaluationService.listResults(
        ctx.user.tenantId,
        Number(req.nextUrl.searchParams.get("take") ?? 100),
      ),
    ),
  );
}
