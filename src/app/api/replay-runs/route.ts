import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { replayService } from "@/modules/traceability";
export async function GET(r: NextRequest) {
  return withPermission(r, "replay.execute", async (c) =>
    NextResponse.json(await replayService.list(c.user.tenantId)),
  );
}
export async function POST(r: NextRequest) {
  return withPermission(r, "replay.execute", async (c) =>
    NextResponse.json(
      await replayService.create(await r.json(), {
        tenantId: c.user.tenantId,
        userId: c.user.id,
        correlationId: c.correlationId,
      }),
      { status: 201 },
    ),
  );
}
