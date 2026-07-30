import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { analyticsService } from "@/modules/analytics";
export async function GET(r: NextRequest) {
  return withPermission(r, "analytics.read", async (c) =>
    NextResponse.json(await analyticsService.listCohorts(c.user.tenantId)),
  );
}
export async function POST(r: NextRequest) {
  return withPermission(r, "analytics.execute", async (c) =>
    NextResponse.json(
      await analyticsService.createCohort(await r.json(), {
        tenantId: c.user.tenantId,
        userId: c.user.id,
      }),
      { status: 201 },
    ),
  );
}
