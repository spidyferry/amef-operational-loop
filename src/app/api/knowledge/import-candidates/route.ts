import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { knowledgeService } from "@/modules/knowledge";
export async function POST(req: NextRequest) {
  return withPermission(req, "knowledge.manage", async (c) =>
    NextResponse.json(
      await knowledgeService.createImport(await req.json(), {
        tenantId: c.user.tenantId,
        actorUserId: c.user.id,
        correlationId: c.correlationId,
      }),
      { status: 201 },
    ),
  );
}
