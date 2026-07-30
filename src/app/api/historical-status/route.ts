import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { historicalStatusService } from "@/modules/traceability";
export async function GET(r: NextRequest) {
  return withPermission(r, "trace.read", async (c) => {
    const u = new URL(r.url),
      zoneId = u.searchParams.get("zoneId"),
      at = u.searchParams.get("at");
    if (!zoneId || !at)
      return NextResponse.json(
        { error: "zoneId and at required" },
        { status: 400 },
      );
    return NextResponse.json(
      await historicalStatusService.reconstruct(
        c.user.tenantId,
        zoneId,
        new Date(at),
      ),
    );
  });
}
