import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { prisma } from "@/lib/prisma";
export async function GET(
  r: NextRequest,
  { params }: { params: { id: string } },
) {
  return withPermission(r, "analytics.read", async (c) =>
    NextResponse.json(
      await prisma.researchExport.findFirst({
        where: { id: params.id, tenantId: c.user.tenantId },
      }),
    ),
  );
}
