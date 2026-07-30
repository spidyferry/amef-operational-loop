import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { artifactService } from "@/modules/artifacts/application/artifact-service";
export async function POST(
  r: NextRequest,
  { params }: { params: { artifactId: string } },
) {
  return withPermission(r, "artifact.manage", async (c) =>
    NextResponse.json(
      await artifactService.complete(
        params.artifactId,
        await r.json(),
        c.user.tenantId,
      ),
    ),
  );
}
