import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { contributorService } from "@/modules/contributor";
export const dynamic = "force-dynamic";
export async function GET(
  req: NextRequest,
  { params }: { params: { facilityId: string } },
) {
  return withPermission(req, "observation.create", async (ctx) =>
    NextResponse.json({
      zones: await contributorService.listZones(
        ctx.user.tenantId,
        params.facilityId,
      ),
      producer: await contributorService.activeCrowdProducer(ctx.user.tenantId),
    }),
  );
}
