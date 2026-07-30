import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { operationalService, OperationalError } from "@/modules/operational";
export async function POST(req: NextRequest) {
  return withPermission(req, "trace.read", async (c) => {
    try {
      const b = await req.json();
      const w = b.windowId
        ? await operationalService.getWindow(b.windowId, c.user.tenantId)
        : await operationalService.openWindow(
            b.zoneId,
            c.user.tenantId,
            b.referenceTime ? new Date(b.referenceTime) : new Date(),
          );
      if (!w)
        return NextResponse.json(
          { error: "Window not found" },
          { status: 404 },
        );
      return NextResponse.json(
        await operationalService.runWindow(
          w.id,
          c.user.tenantId,
          c.user.id,
          "MANUAL",
        ),
        { status: 201 },
      );
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "Run failed" },
        { status: e instanceof OperationalError ? e.status : 500 },
      );
    }
  });
}
