import { NextRequest, NextResponse } from "next/server";
/* eslint-disable-next-line no-restricted-imports -- temporary admin route, will use service layer in future prompt */
import { prisma } from "@/server/db";
import { withPermission } from "@/modules/identity/application/route-guard";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return withPermission(req, "producer.read", async (ctx) => {
    const producers = await prisma.producer.findMany({
      where: { tenantId: ctx.user.tenantId },
      orderBy: { name: "asc" },
      select: {
        id: true,
        tenantId: true,
        name: true,
        producerType: true,
        createdAt: true,
        updatedAt: true,
        registrations: { orderBy: { registeredAt: "desc" }, take: 1 },
      },
    });

    return NextResponse.json({
      producers: producers.map((p) => ({
        ...p,
        createdAt: p.createdAt.toISOString(),
        updatedAt: p.updatedAt.toISOString(),
        currentRegistration: p.registrations[0]
          ? {
              status: p.registrations[0].status,
              registeredAt: p.registrations[0].registeredAt.toISOString(),
            }
          : null,
        registrations: undefined,
      })),
    });
  });
}
