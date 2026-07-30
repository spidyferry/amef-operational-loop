import { NextRequest, NextResponse } from "next/server";
/* eslint-disable-next-line no-restricted-imports -- temporary admin route, will use service layer in future prompt */
import { prisma } from "@/server/db";
import { withPermission } from "@/modules/identity/application/route-guard";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return withPermission(req, "facility.read", async (ctx) => {
    const tenants = await prisma.tenant.findMany({
      where: ctx.user.roles.includes("ADMINISTRATOR")
        ? {}
        : { id: ctx.user.tenantId },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      tenants: tenants.map((t) => ({
        ...t,
        createdAt: t.createdAt.toISOString(),
        updatedAt: t.updatedAt.toISOString(),
      })),
    });
  });
}
