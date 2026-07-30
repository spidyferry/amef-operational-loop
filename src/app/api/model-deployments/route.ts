import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { modelManagementService as s } from "@/modules/models/application";
export async function GET(r: NextRequest) {
  return withPermission(r, "model.read", async (c) =>
    NextResponse.json(await s.listDeployments(c.user.tenantId)),
  );
}
export async function POST(r: NextRequest) {
  return withPermission(r, "model.manage", async (c) =>
    NextResponse.json(
      await s.createDeployment(await r.json(), {
        tenantId: c.user.tenantId,
        userId: c.user.id,
      }),
      { status: 201 },
    ),
  );
}
