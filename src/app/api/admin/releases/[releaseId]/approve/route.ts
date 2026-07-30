import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { prisma } from "@/lib/prisma";
export async function POST(
  req: NextRequest,
  { params }: { params: { releaseId: string } },
) {
  return withPermission(req, "release_gate.assess", async (c) => {
    const gate = await prisma.releaseGateAssessment.findFirst({
      where: { tenantId: c.user.tenantId, status: "PASS" },
      orderBy: { assessedAt: "desc" },
    });
    if (!gate)
      return NextResponse.json(
        { error: "RELEASE_GATE_NOT_PASSING" },
        { status: 409 },
      );
    return NextResponse.json(
      await prisma.$transaction(async (tx) => {
        await tx.releaseApproval.create({
          data: {
            releaseId: params.releaseId,
            approverId: c.user.id,
            decision: "APPROVED",
            reason: "Release gate passed",
          },
        });
        return tx.releaseBaseline.update({
          where: { id: params.releaseId },
          data: { status: "APPROVED", approvedAt: new Date() },
        });
      }),
    );
  });
}
