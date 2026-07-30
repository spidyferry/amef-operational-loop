import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { learningService } from "@/modules/learning";
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  return withPermission(req, "learning.execute", async (c) => {
    const x = await learningService.getCandidate(params.id, c.user.tenantId);
    return x
      ? NextResponse.json(x)
      : NextResponse.json({ error: "Not found" }, { status: 404 });
  });
}
