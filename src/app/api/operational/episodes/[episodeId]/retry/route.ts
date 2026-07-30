import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { operationalService } from "@/modules/operational";
export async function POST(
  req: NextRequest,
  { params }: { params: { episodeId: string } },
) {
  return withPermission(req, "trace.read", async (c) =>
    NextResponse.json(
      await operationalService.retry(
        params.episodeId,
        c.user.tenantId,
        c.user.id,
      ),
      { status: 201 },
    ),
  );
}
