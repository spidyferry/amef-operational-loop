import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { knowledgeService } from "@/modules/knowledge";
export async function POST(
  req: NextRequest,
  { params }: { params: { versionId: string } },
) {
  return withPermission(req, "knowledge.manage", async (c) =>
    NextResponse.json(
      await knowledgeService.transition(
        params.versionId,
        "supersede",
        await req.json().catch(() => ({})),
        {
          tenantId: c.user.tenantId,
          actorUserId: c.user.id,
          correlationId: c.correlationId,
        },
      ),
    ),
  );
}
