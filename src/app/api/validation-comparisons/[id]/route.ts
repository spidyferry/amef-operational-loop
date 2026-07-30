import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { validationService } from "@/modules/validation";
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  return withPermission(req, "validation.perform", async (ctx) => {
    const v = await validationService.getComparison(
      params.id,
      ctx.user.tenantId,
    );
    return v
      ? NextResponse.json(v)
      : NextResponse.json({ error: "Not found" }, { status: 404 });
  });
}
