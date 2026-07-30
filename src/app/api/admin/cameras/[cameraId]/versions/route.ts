import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { cameraService } from "@/modules/cameras/application/camera-service";
export async function POST(
  r: NextRequest,
  { params }: { params: { cameraId: string } },
) {
  return withPermission(r, "producer.manage", async (c) =>
    NextResponse.json(
      await cameraService.addVersion(
        params.cameraId,
        await r.json(),
        c.user.tenantId,
      ),
      { status: 201 },
    ),
  );
}
