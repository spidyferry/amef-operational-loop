import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { datasetService } from "@/modules/datasets";
export async function GET(
  r: NextRequest,
  { params }: { params: { snapshotId: string } },
) {
  return withPermission(r, "dataset.read", async (c) =>
    NextResponse.json(
      await datasetService.getSnapshot(params.snapshotId, c.user.tenantId),
    ),
  );
}
