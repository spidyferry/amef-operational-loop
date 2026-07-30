import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { cameraService } from "@/modules/cameras/application/camera-service";
export async function GET(
  r: NextRequest,
  { params }: { params: { cameraId: string } },
) {
  return withPermission(r, "producer.read", async (c) =>
    NextResponse.json(
      await cameraService.get(params.cameraId, c.user.tenantId),
    ),
  );
}
