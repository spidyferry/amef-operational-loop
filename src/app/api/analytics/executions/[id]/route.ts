import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { analyticsService } from "@/modules/analytics";
export async function GET(
  r: NextRequest,
  { params }: { params: { id: string } },
) {
  return withPermission(r, "analytics.read", async (c) =>
    NextResponse.json(await analyticsService.get(params.id, c.user.tenantId)),
  );
}
