import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { facilityZoneManagementService as service } from "@/modules/facilities/application/service-instance";
import { adminResponseError } from "@/modules/facilities/application/http";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  return withPermission(req, "facility.read", async (ctx) =>
    NextResponse.json({
      facilities: await service.listFacilities(ctx.user.tenantId),
    }),
  );
}
export async function POST(req: NextRequest) {
  return withPermission(req, "facility.manage", async (ctx) => {
    try {
      return NextResponse.json(
        {
          facility: await service.createFacility(
            ctx.user.tenantId,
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
