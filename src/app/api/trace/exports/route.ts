import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { traceService } from "@/modules/traceability";
export async function POST(r: NextRequest) {
  return withPermission(r, "trace.export", async (c) =>
    NextResponse.json(
      await traceService.createExport(await r.json(), {
        tenantId: c.user.tenantId,
        userId: c.user.id,
      }),
      { status: 201 },
    ),
  );
}
