import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { technicalIntakeService as service } from "@/modules/observations";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  return withPermission(req, "observation.read.own", async (ctx) =>
    NextResponse.json({
      observations: await service.list(ctx.user.tenantId, {
        actorUserId: ctx.user.id,
      }),
    }),
  );
}
