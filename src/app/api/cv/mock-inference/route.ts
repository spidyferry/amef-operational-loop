import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { cvService } from "@/modules/cv/application/cv-service";
export async function POST(r: NextRequest) {
  return withPermission(r, "model.manage", async (c) =>
    NextResponse.json(
      await cvService.mock(await r.json(), {
        tenantId: c.user.tenantId,
        actorUserId: c.user.id,
      }),
      { status: 201 },
    ),
  );
}
