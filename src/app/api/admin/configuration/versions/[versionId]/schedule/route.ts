import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { withPermission } from "@/modules/identity/application/route-guard";
import { ConfigurationService } from "@/modules/configuration/application";
export async function POST(
  req: NextRequest,
  { params }: { params: { versionId: string } },
) {
  return withPermission(req, "configuration.activate", async (ctx) => {
    try {
      const body = await req.json().catch(() => ({}));
      const service = new ConfigurationService(prisma);
      const result = await service.transition(
        params.versionId,
        "schedule",
        ctx.user.id,
        body.reason,
      );
      await prisma.auditEvent.create({
        data: {
          actorId: ctx.user.id,
          actorType: "user",
          tenantId: ctx.user.tenantId,
          action: "configuration.version.schedule",
          resourceType: "configuration_version",
          resourceId: params.versionId,
          details: { reason: body.reason ?? null },
          occurredAt: new Date(),
        },
      });
      return NextResponse.json({ result });
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "Failed" },
        { status: 409 },
      );
    }
  });
}
