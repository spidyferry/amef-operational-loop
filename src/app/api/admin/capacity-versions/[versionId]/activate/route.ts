import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { facilityZoneManagementService as service } from "@/modules/facilities/application/service-instance";
import { adminResponseError } from "@/modules/facilities/application/http";
export async function POST(
  req: NextRequest,
  { params }: { params: { versionId: string } },
) {
  return withPermission(req, "capacity.manage", async (ctx) => {
    try {
      return NextResponse.json({
        version: await service.transitionCapacity(
          params.versionId,
          ctx.user.id,
          "activate",
        ),
      });
    } catch (e) {
      return adminResponseError(e);
    }
  });
}
