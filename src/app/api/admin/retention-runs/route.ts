import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { retentionRunSchema } from "@/modules/hardening/domain/security";
import { prisma } from "@/lib/prisma";
export async function POST(req: NextRequest) {
  return withPermission(req, "configuration.manage", async (c) => {
    const p = retentionRunSchema.parse(await req.json());
    const policy = await prisma.retentionPolicy.findFirstOrThrow({
      where: {
        code: p.policyCode,
        OR: [{ tenantId: c.user.tenantId }, { tenantId: null }],
      },
      orderBy: { version: "desc" },
    });
    return NextResponse.json(
      await prisma.retentionRun.create({
        data: {
          tenantId: c.user.tenantId,
          policyId: policy.id,
          dryRun: p.dryRun,
          status: "PENDING",
          idempotencyKey: p.idempotencyKey,
          requestedBy: c.user.id,
        },
      }),
      { status: 202 },
    );
  });
}
