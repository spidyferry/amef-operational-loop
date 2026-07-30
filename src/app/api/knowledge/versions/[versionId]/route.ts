import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { knowledgeService } from "@/modules/knowledge";
export async function GET(
  req: NextRequest,
  { params }: { params: { versionId: string } },
) {
  return withPermission(req, "knowledge.read", async (c) => {
    const x = await knowledgeService.getVersion(
      params.versionId,
      c.user.tenantId,
    );
    return x
      ? NextResponse.json(x)
      : NextResponse.json({ error: "Not found" }, { status: 404 });
  });
}
