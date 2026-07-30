import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import {
  qualificationService,
  QualificationError,
} from "@/modules/qualification";
export const dynamic = "force-dynamic";
export async function POST(
  req: NextRequest,
  { params }: { params: { observationId: string } },
) {
  return withPermission(req, "trace.read", async (ctx) => {
    try {
      const body = await req.json();
      const result = await qualificationService.execute(
        {
          observationId: params.observationId,
          purpose: body.purpose,
          claimIds: body.claimIds,
        },
        {
          tenantId: ctx.user.tenantId,
          actorUserId: ctx.user.id,
          correlationId: req.headers.get("x-correlation-id") ?? undefined,
          causationId: req.headers.get("x-causation-id") ?? undefined,
        },
      );
      return NextResponse.json(result, { status: 201 });
    } catch (e) {
      return e instanceof QualificationError
        ? NextResponse.json(
            { error: e.message, code: e.code },
            { status: e.status },
          )
        : NextResponse.json({ error: "Qualification failed" }, { status: 500 });
    }
  });
}
