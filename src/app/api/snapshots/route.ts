import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { datasetService } from "@/modules/datasets";
export async function GET(r: NextRequest) {
  return withPermission(r, "dataset.read", async (c) =>
    NextResponse.json(await datasetService.listSnapshots(c.user.tenantId)),
  );
}
export async function POST(r: NextRequest) {
  return withPermission(r, "dataset.manage", async (c) =>
    NextResponse.json(
      await datasetService.createSnapshot(await r.json(), {
        tenantId: c.user.tenantId,
        actorUserId: c.user.id,
        correlationId: c.correlationId,
      }),
      { status: 201 },
    ),
  );
}
