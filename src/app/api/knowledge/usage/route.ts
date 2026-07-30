import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { knowledgeService } from "@/modules/knowledge";
export async function GET(req: NextRequest) {
  return withPermission(req, "knowledge.read", async (c) =>
    NextResponse.json(await knowledgeService.listUsage(c.user.tenantId)),
  );
}
