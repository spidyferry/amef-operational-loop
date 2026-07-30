import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { datasetService } from "@/modules/datasets";
export async function POST(
  r: NextRequest,
  { params }: { params: { versionId: string } },
) {
  return withPermission(r, "dataset.manage", async (c) =>
    NextResponse.json(
      await datasetService.lifecycle(params.versionId, "release", {
        tenantId: c.user.tenantId,
        actorUserId: c.user.id,
        correlationId: c.correlationId,
      }),
    ),
  );
}
