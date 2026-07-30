import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { traceService } from "@/modules/traceability";
export async function GET(
  r: NextRequest,
  { params }: { params: { resourceType: string; resourceId: string } },
) {
  return withPermission(r, "trace.read", async (c) =>
    NextResponse.json(
      await traceService.get(
        params.resourceType,
        params.resourceId,
        c.user.tenantId,
        "downstream" as any,
      ),
    ),
  );
}
