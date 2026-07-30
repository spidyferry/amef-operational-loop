import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { operationalService } from "@/modules/operational";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  return withPermission(req, "trace.read", async (c) =>
    NextResponse.json(await operationalService.listEpisodes(c.user.tenantId)),
  );
}
