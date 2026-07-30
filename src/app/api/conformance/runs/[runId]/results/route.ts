import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { conformanceService } from "@/modules/conformance";
export async function GET(
  r: NextRequest,
  { params }: { params: { runId: string } },
) {
  return withPermission(r, "conformance.read", async (c) =>
    NextResponse.json(
      (await conformanceService.getRun(params.runId, c.user.tenantId))
        ?.results ?? [],
    ),
  );
}
