import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import {
  technicalIntakeService as service,
  IntakeError,
} from "@/modules/observations";
export async function POST(
  req: NextRequest,
  { params }: { params: { observationId: string } },
) {
  return withPermission(req, "observation.create", async (ctx) => {
    const text = await req.text();
    try {
      const observation = await service.correct(
        params.observationId,
        JSON.parse(text),
        {
          tenantId: ctx.user.tenantId,
          actorUserId: ctx.user.id,
          mediaType: req.headers.get("content-type") ?? "application/json",
          payloadSize: Buffer.byteLength(text),
          idempotencyKey: req.headers.get("idempotency-key") ?? "",
          requestId: req.headers.get("x-request-id") ?? undefined,
          correlationId: req.headers.get("x-correlation-id") ?? undefined,
          causationId: req.headers.get("x-causation-id") ?? undefined,
        },
      );
      return NextResponse.json({ observation }, { status: 201 });
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof IntakeError ? e.message : "Correction failed" },
        { status: e instanceof IntakeError ? e.status : 500 },
      );
    }
  });
}
