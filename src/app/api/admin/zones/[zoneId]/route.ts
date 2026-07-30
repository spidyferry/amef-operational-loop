import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { facilityZoneManagementService as service } from "@/modules/facilities/application/service-instance";
export async function GET(
  req: NextRequest,
  { params }: { params: { zoneId: string } },
) {
  return withPermission(req, "zone.read", async (ctx) => {
    const zone = await service.getZone(ctx.user.tenantId, params.zoneId);
    return zone
      ? NextResponse.json({ zone })
      : NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  });
}
