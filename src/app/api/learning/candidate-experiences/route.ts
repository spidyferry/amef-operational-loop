import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { learningService } from "@/modules/learning";
export async function GET(req: NextRequest) {
  return withPermission(req, "learning.execute", async (c) =>
    NextResponse.json(await learningService.listCandidates(c.user.tenantId)),
  );
}
export async function POST(req: NextRequest) {
  return withPermission(req, "learning.execute", async (c) =>
    NextResponse.json(
      await learningService.createCandidate(await req.json(), {
        tenantId: c.user.tenantId,
        actorUserId: c.user.id,
        correlationId: c.correlationId,
      }),
      { status: 201 },
    ),
  );
}
