import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { qualificationService } from "@/modules/qualification";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  return withPermission(req, "trace.read", async (ctx) =>
    NextResponse.json({
      records: await qualificationService.listRecords(ctx.user.tenantId),
    }),
  );
}
