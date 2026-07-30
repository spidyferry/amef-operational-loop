import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { quarantineService } from "@/modules/quarantine";
export async function POST(
  req: NextRequest,
  { params }: { params: { caseId: string } },
) {
  return withPermission(req, "quarantine.manage", async (ctx) =>
    NextResponse.json(
      await quarantineService.requestValidation(params.caseId, {
        tenantId: ctx.user.tenantId,
        actorUserId: ctx.user.id,
        correlationId: ctx.correlationId,
      }),
    ),
  );
}
