import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { conformanceService } from "@/modules/conformance";
export async function POST(
  r: NextRequest,
  { params }: { params: { resultId: string } },
) {
  return withPermission(r, "conformance.waive", async (c) =>
    NextResponse.json(
      await conformanceService.waive(params.resultId, await r.json(), {
        tenantId: c.user.tenantId,
        userId: c.user.id,
      }),
      { status: 201 },
    ),
  );
}
