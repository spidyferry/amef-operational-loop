import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { prisma } from "@/lib/prisma";
export async function GET(
  r: NextRequest,
  { params }: { params: { exportId: string } },
) {
  return withPermission(r, "trace.export", async (c) => {
    const x = await prisma.traceExport.findFirst({
      where: { id: params.exportId, tenantId: c.user.tenantId },
    });
    return x
      ? NextResponse.json(x)
      : NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  });
}
