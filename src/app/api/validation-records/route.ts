import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { validationService } from "@/modules/validation";
export async function GET(req: NextRequest) {
  return withPermission(req, "validation.perform", async (ctx) =>
    NextResponse.json(await validationService.listRecords(ctx.user.tenantId)),
  );
}
