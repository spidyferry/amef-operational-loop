import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/modules/identity/application/auth-context";
import { prisma } from "@/lib/prisma";
import {
  evidenceRepository,
  EvidenceRepositoryError,
} from "@/modules/evidence";
export async function GET(
  req: NextRequest,
  { params }: { params: { evidenceId: string } },
) {
  const ctx = await getAuthContext(req, prisma);
  if (!ctx)
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 },
    );
  try {
    return NextResponse.json({
      evidence: await evidenceRepository.get(params.evidenceId, {
        tenantId: ctx.user.tenantId,
        userId: ctx.user.id,
        canTrace: ctx.user.permissions.has("trace.read"),
        canReadAllObservations: ctx.user.permissions.has(
          "observation.read.all",
        ),
      }),
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: e instanceof EvidenceRepositoryError ? e.status : 500 },
    );
  }
}
export async function POST() {
  return NextResponse.json(
    { error: "Ordinary Evidence mutation is prohibited" },
    { status: 405, headers: { Allow: "GET" } },
  );
}
export const PATCH = POST;
export const PUT = POST;
export const DELETE = POST;
