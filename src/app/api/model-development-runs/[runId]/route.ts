import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { modelManagementService as s } from "@/modules/models/application";
export async function GET(
  r: NextRequest,
  { params }: { params: { runId: string } },
) {
  return withPermission(r, "model.read", async (c) =>
    NextResponse.json(await s.run(params.runId, c.user.tenantId)),
  );
}
