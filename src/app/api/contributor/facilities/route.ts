import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { contributorService } from "@/modules/contributor";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  return withPermission(req, "observation.create", async (ctx) =>
    NextResponse.json({
      facilities: await contributorService.listFacilities(ctx.user.tenantId),
    }),
  );
}
