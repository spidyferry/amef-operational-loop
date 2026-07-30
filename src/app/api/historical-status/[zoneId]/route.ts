import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { historicalStatusService } from "@/modules/traceability";
export async function GET(
  r: NextRequest,
  { params }: { params: { zoneId: string } },
) {
  return withPermission(r, "trace.read", async (c) => {
    const at = new URL(r.url).searchParams.get("at");
    if (!at)
      return NextResponse.json({ error: "at required" }, { status: 400 });
    return NextResponse.json(
      await historicalStatusService.reconstruct(
        c.user.tenantId,
        params.zoneId,
        new Date(at),
      ),
    );
  });
}
