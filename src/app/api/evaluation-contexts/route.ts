import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { evaluationService, EvaluationError } from "@/modules/evaluation";
export const dynamic = "force-dynamic";
export async function POST(req: NextRequest) {
  return withPermission(req, "trace.read", async (ctx) => {
    try {
      return NextResponse.json(
        await evaluationService.createContext(await req.json(), {
          tenantId: ctx.user.tenantId,
          actorUserId: ctx.user.id,
          correlationId: req.headers.get("x-correlation-id") ?? undefined,
          causationId: req.headers.get("x-causation-id") ?? undefined,
        }),
        { status: 201 },
      );
    } catch (e) {
      return NextResponse.json(
        {
          error: e instanceof Error ? e.message : "Evaluation failed",
          code: e instanceof EvaluationError ? e.code : "EVALUATION_ERROR",
        },
        { status: e instanceof EvaluationError ? e.status : 500 },
      );
    }
  });
}
