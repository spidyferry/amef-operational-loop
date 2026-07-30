import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { contributorService } from "@/modules/contributor";
export const dynamic = "force-dynamic";
export async function POST(req: NextRequest) {
  return withPermission(req, "observation.create", async (ctx) => {
    try {
      return NextResponse.json({
        assessment: await contributorService.assessGeofence(await req.json(), {
          tenantId: ctx.user.tenantId,
          actorUserId: ctx.user.id,
        }),
      });
    } catch (error) {
      return NextResponse.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "Geofence assessment failed",
        },
        { status: 400 },
      );
    }
  });
}
