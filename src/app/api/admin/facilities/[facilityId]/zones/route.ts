import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { facilityZoneManagementService as service } from "@/modules/facilities/application/service-instance";
import { adminResponseError } from "@/modules/facilities/application/http";
export async function GET(
  req: NextRequest,
  { params }: { params: { facilityId: string } },
) {
  return withPermission(req, "zone.read", async (ctx) =>
    NextResponse.json({
      zones: await service.listZones(ctx.user.tenantId, params.facilityId),
    }),
  );
}
export async function POST(
  req: NextRequest,
  { params }: { params: { facilityId: string } },
) {
  return withPermission(req, "zone.manage", async (ctx) => {
    try {
      return NextResponse.json(
        {
          zone: await service.createZone(
            ctx.user.tenantId,
            params.facilityId,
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
