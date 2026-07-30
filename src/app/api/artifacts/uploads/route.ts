import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { artifactService } from "@/modules/artifacts/application/artifact-service";
export async function POST(r: NextRequest) {
  return withPermission(r, "artifact.manage", async (c) =>
    NextResponse.json(
      await artifactService.initiate(await r.json(), {
        tenantId: c.user.tenantId,
        actorUserId: c.user.id,
      }),
      { status: 201 },
    ),
  );
}
