import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { artifactService } from "@/modules/artifacts/application/artifact-service";
export async function GET(
  r: NextRequest,
  { params }: { params: { artifactId: string } },
) {
  return withPermission(r, "trace.read", async (c) =>
    NextResponse.json(
      await artifactService.lineage(params.artifactId, c.user.tenantId),
    ),
  );
}
