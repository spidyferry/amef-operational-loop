import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { prisma } from "@/lib/prisma";
export async function GET(
  r: NextRequest,
  { params }: { params: { auditEventId: string } },
) {
  return withPermission(r, "audit.read", async (c) => {
    const x = await prisma.auditEvent.findFirst({
      where: { id: params.auditEventId, tenantId: c.user.tenantId },
    });
    return x
      ? NextResponse.json(x)
      : NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  });
}
