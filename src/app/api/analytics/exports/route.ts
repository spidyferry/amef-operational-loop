import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { analyticsService } from "@/modules/analytics";
export async function POST(r: NextRequest) {
  return withPermission(r, "analytics.export", async (c) =>
    NextResponse.json(
      await analyticsService.createExport(await r.json(), {
        tenantId: c.user.tenantId,
        userId: c.user.id,
      }),
      { status: 201 },
    ),
  );
}
