import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { prisma } from "@/lib/prisma";
export async function GET(r: NextRequest) {
  return withPermission(r, "audit.read", async (c) =>
    NextResponse.json(
      await prisma.auditEvent.findMany({
        where: { tenantId: c.user.tenantId },
        orderBy: { occurredAt: "desc" },
        take: 200,
      }),
    ),
  );
}
