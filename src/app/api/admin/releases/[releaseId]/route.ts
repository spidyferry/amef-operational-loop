import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { prisma } from "@/lib/prisma";
export async function GET(
  req: NextRequest,
  { params }: { params: { releaseId: string } },
) {
  return withPermission(req, "release_gate.read", async (c) => {
    const r = await prisma.releaseBaseline.findFirst({
      where: { id: params.releaseId, tenantId: c.user.tenantId },
      include: {
        components: true,
        approvals: true,
        deployments: true,
        rollbacks: true,
      },
    });
    return r
      ? NextResponse.json(r)
      : NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  });
}
