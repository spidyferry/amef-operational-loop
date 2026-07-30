import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { facilityZoneManagementService as service } from "@/modules/facilities/application/service-instance";
import { adminResponseError } from "@/modules/facilities/application/http";
export const dynamic = "force-dynamic";
export async function GET(
  req: NextRequest,
  { params }: { params: { facilityId: string } },
) {
  return withPermission(req, "facility.read", async (ctx) => {
    const facility = await service.getFacility(
      ctx.user.tenantId,
      params.facilityId,
    );
    return facility
      ? NextResponse.json({ facility })
      : NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  });
}
export async function PATCH(
  req: NextRequest,
  { params }: { params: { facilityId: string } },
) {
  return withPermission(req, "facility.manage", async (ctx) => {
    try {
      return NextResponse.json({
        facility: await service.updateFacility(
          ctx.user.tenantId,
          params.facilityId,
          ctx.user.id,
          await req.json(),
        ),
      });
    } catch (e) {
      return adminResponseError(e);
    }
  });
}
