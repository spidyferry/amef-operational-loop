import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import {
  qualificationService,
  QualificationError,
} from "@/modules/qualification";
export const dynamic = "force-dynamic";
const fail = (e: unknown) =>
  e instanceof QualificationError
    ? NextResponse.json(
        { error: e.message, code: e.code },
        { status: e.status },
      )
    : NextResponse.json({ error: "Qualification failed" }, { status: 500 });
export async function POST(req: NextRequest) {
  return withPermission(req, "trace.read", async (ctx) => {
    try {
      const body = await req.json();
      return NextResponse.json(
        await qualificationService.execute(body, {
          tenantId: ctx.user.tenantId,
          actorUserId: ctx.user.id,
          correlationId: req.headers.get("x-correlation-id") ?? undefined,
          causationId: req.headers.get("x-causation-id") ?? undefined,
        }),
        { status: 201 },
      );
    } catch (e) {
      return fail(e);
    }
  });
}
