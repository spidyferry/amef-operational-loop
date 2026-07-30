import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { qualificationService } from "@/modules/qualification";
export const dynamic = "force-dynamic";
export async function GET(
  req: NextRequest,
  { params }: { params: { recordId: string } },
) {
  return withPermission(req, "trace.read", async (ctx) => {
    const row = await qualificationService.getRecord(
      params.recordId,
      ctx.user.tenantId,
    );
    return row
      ? NextResponse.json({ record: row })
      : NextResponse.json({ error: "Not found" }, { status: 404 });
  });
}
