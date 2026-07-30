import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { releaseCreateSchema } from "@/modules/hardening/domain/security";
import { createRelease } from "@/modules/hardening/application/services";
import { prisma } from "@/lib/prisma";
export async function GET(req: NextRequest) {
  return withPermission(req, "release_gate.read", async (c) =>
    NextResponse.json(
      await prisma.releaseBaseline.findMany({
        where: { tenantId: c.user.tenantId },
        include: { components: true, approvals: true },
        orderBy: { createdAt: "desc" },
      }),
    ),
  );
}
export async function POST(req: NextRequest) {
  return withPermission(req, "release_gate.assess", async (c) =>
    NextResponse.json(
      await createRelease(
        releaseCreateSchema.parse(await req.json()),
        c.user.id,
        c.user.tenantId,
      ),
      { status: 201 },
    ),
  );
}
