import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { reasoningService, ReasoningError } from "@/modules/reasoning";
export const dynamic = "force-dynamic";
export async function POST(req: NextRequest) {
  return withPermission(req, "trace.read", async (c) => {
    try {
      return NextResponse.json(
        await reasoningService.create(await req.json(), {
          tenantId: c.user.tenantId,
          actorUserId: c.user.id,
          correlationId: req.headers.get("x-correlation-id") ?? undefined,
          causationId: req.headers.get("x-causation-id") ?? undefined,
        }),
        { status: 201 },
      );
    } catch (e) {
      return NextResponse.json(
        {
          error: e instanceof Error ? e.message : "Reasoning failed",
          code: e instanceof ReasoningError ? e.code : "REASONING_ERROR",
        },
        { status: e instanceof ReasoningError ? e.status : 500 },
      );
    }
  });
}
