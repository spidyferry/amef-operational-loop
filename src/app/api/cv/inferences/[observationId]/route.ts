import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { cvService } from "@/modules/cv/application/cv-service";
export async function GET(
  r: NextRequest,
  { params }: { params: { observationId: string } },
) {
  return withPermission(r, "trace.read", async (c) =>
    NextResponse.json(
      await cvService.inference(params.observationId, c.user.tenantId),
    ),
  );
}
