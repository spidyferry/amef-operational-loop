import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { cvService } from "@/modules/cv/application/cv-service";
export async function GET(r: NextRequest) {
  return withPermission(r, "model.manage", async (c) =>
    NextResponse.json({
      deployments: await cvService.deployments(c.user.tenantId),
    }),
  );
}
