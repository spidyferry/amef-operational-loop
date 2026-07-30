import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { quarantineService } from "@/modules/quarantine";
export async function GET(
  req: NextRequest,
  { params }: { params: { caseId: string } },
) {
  return withPermission(req, "quarantine.read", async (ctx) => {
    const v = await quarantineService.get(
      params.caseId,
      ctx.user.tenantId,
      true,
    );
    return v
      ? NextResponse.json(v)
      : NextResponse.json({ error: "Not found" }, { status: 404 });
  });
}
