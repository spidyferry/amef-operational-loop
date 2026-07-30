import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { quarantineService } from "@/modules/quarantine";
export async function GET(req: NextRequest) {
  return withPermission(req, "quarantine.read", async (ctx) =>
    NextResponse.json(await quarantineService.list(ctx.user.tenantId)),
  );
}
export async function POST(req: NextRequest) {
  return withPermission(req, "quarantine.manage", async (ctx) =>
    NextResponse.json(
      await quarantineService.open(await req.json(), {
        tenantId: ctx.user.tenantId,
        actorUserId: ctx.user.id,
        correlationId: ctx.correlationId,
      }),
      { status: 201 },
    ),
  );
}
