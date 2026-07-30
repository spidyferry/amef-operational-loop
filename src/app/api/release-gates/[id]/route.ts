import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { conformanceService } from "@/modules/conformance";
export async function GET(
  r: NextRequest,
  { params }: { params: { id: string } },
) {
  return withPermission(r, "release_gate.read", async (c) =>
    NextResponse.json(
      await conformanceService.getReleaseGate(params.id, c.user.tenantId),
    ),
  );
}
