import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { conformanceService } from "@/modules/conformance";
export async function GET(r: NextRequest) {
  return withPermission(r, "release_gate.read", async (c) =>
    NextResponse.json(
      await conformanceService.listReleaseGates(c.user.tenantId),
    ),
  );
}
export async function POST(r: NextRequest) {
  return withPermission(r, "release_gate.assess", async (c) =>
    NextResponse.json(
      await conformanceService.assessRelease(await r.json(), {
        tenantId: c.user.tenantId,
        userId: c.user.id,
      }),
      { status: 201 },
    ),
  );
}
