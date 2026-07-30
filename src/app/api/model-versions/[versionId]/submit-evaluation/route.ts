import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { modelManagementService as s } from "@/modules/models/application";
export async function POST(
  r: NextRequest,
  { params }: { params: { versionId: string } },
) {
  return withPermission(r, "model.manage", async (c) =>
    NextResponse.json(
      await s.submitEvaluation(params.versionId, await r.json(), {
        tenantId: c.user.tenantId,
        userId: c.user.id,
      }),
    ),
  );
}
