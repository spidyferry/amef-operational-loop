import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { prisma } from "@/lib/prisma";
export async function GET(req: NextRequest) {
  return withPermission(req, "configuration.read", async (c) =>
    NextResponse.json(
      await prisma.retentionPolicy.findMany({
        where: { OR: [{ tenantId: c.user.tenantId }, { tenantId: null }] },
        orderBy: [{ code: "asc" }, { version: "desc" }],
      }),
    ),
  );
}
