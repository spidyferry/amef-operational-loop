import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { prisma } from "@/lib/prisma";
export async function GET(
  req: NextRequest,
  { params }: { params: { requestId: string } },
) {
  return withPermission(req, "observation.read.own", async (c) => {
    const r = await prisma.dataSubjectRequest.findFirst({
      where: {
        id: params.requestId,
        tenantId: c.user.tenantId,
        requesterUserId: c.user.id,
      },
    });
    return r
      ? NextResponse.json(r)
      : NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  });
}
