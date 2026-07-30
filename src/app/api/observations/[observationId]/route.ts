import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import {
  technicalIntakeService as service,
  IntakeError,
} from "@/modules/observations";
export const dynamic = "force-dynamic";
export async function GET(
  req: NextRequest,
  { params }: { params: { observationId: string } },
) {
  return withPermission(req, "observation.read.all", async (ctx) => {
    try {
      return NextResponse.json({
        observation: await service.get(params.observationId, ctx.user.tenantId),
      });
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof IntakeError ? e.message : "Failed" },
        { status: e instanceof IntakeError ? e.status : 500 },
      );
    }
  });
}
