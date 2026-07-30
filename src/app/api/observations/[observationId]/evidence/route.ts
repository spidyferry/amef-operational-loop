import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/modules/identity/application/auth-context";
import { prisma } from "@/lib/prisma";
import { evidenceRepository } from "@/modules/evidence";
export async function GET(
  req: NextRequest,
  { params }: { params: { observationId: string } },
) {
  const ctx = await getAuthContext(req, prisma);
  if (!ctx)
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 },
    );
  return NextResponse.json(
    await evidenceRepository.listForObservation(params.observationId, {
      tenantId: ctx.user.tenantId,
      userId: ctx.user.id,
      canTrace: ctx.user.permissions.has("trace.read"),
      canReadAllObservations: ctx.user.permissions.has("observation.read.all"),
    }),
  );
}
