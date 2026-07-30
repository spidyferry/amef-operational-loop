import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { validationService } from "@/modules/validation";
export async function POST(req: NextRequest) {
  return withPermission(req, "validation.perform", async (ctx) =>
    NextResponse.json(
      await validationService.compare(await req.json(), {
        tenantId: ctx.user.tenantId,
        actorUserId: ctx.user.id,
        correlationId: ctx.correlationId,
      }),
      { status: 201 },
    ),
  );
}
export async function GET(req: NextRequest) {
  return withPermission(req, "validation.perform", async (ctx) =>
    NextResponse.json(
      await validationService.listComparisons(ctx.user.tenantId),
    ),
  );
}
