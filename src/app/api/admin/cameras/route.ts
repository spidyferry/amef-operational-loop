import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { cameraService } from "@/modules/cameras/application/camera-service";
export async function GET(r: NextRequest) {
  return withPermission(r, "producer.read", async (c) =>
    NextResponse.json({ cameras: await cameraService.list(c.user.tenantId) }),
  );
}
export async function POST(r: NextRequest) {
  return withPermission(r, "producer.manage", async (c) =>
    NextResponse.json(
      await cameraService.create(await r.json(), c.user.tenantId, c.user.id),
      { status: 201 },
    ),
  );
}
