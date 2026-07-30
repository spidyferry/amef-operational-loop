import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { facilityZoneManagementService as service } from "@/modules/facilities/application/service-instance";
import { adminResponseError } from "@/modules/facilities/application/http";
export async function GET(
  req: NextRequest,
  { params }: { params: { zoneId: string } },
) {
  return withPermission(req, "zone.read", async (ctx) => {
    const zone = await service.getZone(ctx.user.tenantId, params.zoneId);
    return NextResponse.json({ versions: zone?.zoneVersions ?? [] });
  });
}
export async function POST(
  req: NextRequest,
  { params }: { params: { zoneId: string } },
) {
  return withPermission(req, "zone.manage", async (ctx) => {
    try {
      return NextResponse.json(
        {
          version: await service.createZoneVersion(
            ctx.user.tenantId,
            params.zoneId,
            ctx.user.id,
            await req.json(),
          ),
        },
        { status: 201 },
      );
    } catch (e) {
      return adminResponseError(e);
    }
  });
}
