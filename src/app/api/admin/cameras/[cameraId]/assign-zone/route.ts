import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { cameraService } from "@/modules/cameras/application/camera-service";
export async function POST(
  r: NextRequest,
  { params }: { params: { cameraId: string } },
) {
  return withPermission(r, "producer.manage", async () =>
    NextResponse.json(
      await cameraService.assign(params.cameraId, await r.json()),
      { status: 201 },
    ),
  );
}
