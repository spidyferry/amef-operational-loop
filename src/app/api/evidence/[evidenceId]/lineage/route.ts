import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { evidenceRepository } from "@/modules/evidence";
export async function GET(
  req: NextRequest,
  { params }: { params: { evidenceId: string } },
) {
  return withPermission(req, "trace.read", async (ctx) =>
    NextResponse.json({
      lineage: await evidenceRepository.lineage(params.evidenceId, {
        tenantId: ctx.user.tenantId,
        userId: ctx.user.id,
        canTrace: true,
        canReadAllObservations: true,
      }),
    }),
  );
}
