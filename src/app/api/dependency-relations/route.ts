import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { relationAnalysisService } from "@/modules/evaluation-relations";
export async function GET(req: NextRequest) {
  return withPermission(req, "trace.read", async (ctx) =>
    NextResponse.json(
      await relationAnalysisService.listDependencies(
        ctx.user.tenantId,
        Number(req.nextUrl.searchParams.get("take") ?? 100),
      ),
    ),
  );
}
