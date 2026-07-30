import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { evaluationService } from "@/modules/evaluation";
export async function POST(
  req: NextRequest,
  { params }: { params: { contextId: string } },
) {
  return withPermission(req, "trace.read", async (ctx) => {
    try {
      const b = await req.json().catch(() => ({}));
      return NextResponse.json(
        await evaluationService.execute(
          params.contextId,
          ctx.user.tenantId,
          b.evidenceIds,
        ),
      );
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "Evaluation failed" },
        { status: 500 },
      );
    }
  });
}
