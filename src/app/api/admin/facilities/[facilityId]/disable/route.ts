import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { facilityZoneManagementService as service } from "@/modules/facilities/application/service-instance";
export async function POST(
  req: NextRequest,
  { params }: { params: { facilityId: string } },
) {
  return withPermission(req, "facility.manage", async (ctx) =>
    NextResponse.json({
      facility: await service.setFacilityEnabled(
        ctx.user.tenantId,
        params.facilityId,
        ctx.user.id,
        false,
      ),
    }),
  );
}
