import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import {
  technicalIntakeService as service,
  IntakeError,
} from "@/modules/observations";
export const dynamic = "force-dynamic";
function error(e: unknown) {
  if (e instanceof IntakeError)
    return NextResponse.json(
      { error: e.message, code: e.code },
      { status: e.status },
    );
  return NextResponse.json(
    { error: "Observation operation failed" },
    { status: 500 },
  );
}
function context(
  req: NextRequest,
  user: { id: string; tenantId: string },
  size: number,
) {
  return {
    tenantId: user.tenantId,
    actorUserId: user.id,
    requestId: req.headers.get("x-request-id") ?? undefined,
    correlationId: req.headers.get("x-correlation-id") ?? undefined,
    causationId: req.headers.get("x-causation-id") ?? undefined,
    mediaType: req.headers.get("content-type") ?? "application/json",
    payloadSize: size,
    idempotencyKey: req.headers.get("idempotency-key") ?? "",
    remoteAddress: req.headers.get("x-forwarded-for") ?? undefined,
    userAgent: req.headers.get("user-agent") ?? undefined,
  };
}
export async function POST(req: NextRequest) {
  return withPermission(req, "observation.create", async (ctx) => {
    const text = await req.text();
    try {
      const observation = await service.record(
        JSON.parse(text),
        context(req, ctx.user, Buffer.byteLength(text)),
      );
      return NextResponse.json({ observation }, { status: 201 });
    } catch (e) {
      return error(e);
    }
  });
}
export async function GET(req: NextRequest) {
  return withPermission(req, "observation.read.all", async (ctx) =>
    NextResponse.json({ observations: await service.list(ctx.user.tenantId) }),
  );
}
