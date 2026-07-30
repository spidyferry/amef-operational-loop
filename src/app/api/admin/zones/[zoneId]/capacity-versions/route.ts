import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { facilityZoneManagementService as service } from "@/modules/facilities/application/service-instance";
import { adminResponseError } from "@/modules/facilities/application/http";
export async function GET(
  req: NextRequest,
  { params }: { params: { zoneId: string } },
) {
  return withPermission(req, "zone.read", async (ctx) =>
    NextResponse.json({
      versions: await service.listCapacityVersions(
        ctx.user.tenantId,
        params.zoneId,
      ),
    }),
  );
}
export async function POST(
  req: NextRequest,
  { params }: { params: { zoneId: string } },
) {
  return withPermission(req, "capacity.manage", async (ctx) => {
    try {
      return NextResponse.json(
        {
          version: await service.createCapacityVersion(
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
