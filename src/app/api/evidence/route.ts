import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/modules/identity/application/auth-context";
import { prisma } from "@/lib/prisma";
import { evidenceRepository } from "@/modules/evidence";
export const dynamic = "force-dynamic";
function date(v: string | null) {
  return v ? new Date(v) : undefined;
}
function cursor(v: string | null) {
  if (!v) return {};
  const [t, id] = v.split("|");
  if (!t || !id) return {};
  return { cursorTime: new Date(t), cursorId: id };
}
export async function GET(req: NextRequest) {
  const ctx = await getAuthContext(req, prisma);
  if (!ctx)
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 },
    );
  const canTrace = ctx.user.permissions.has("trace.read");
  const canReadAll = ctx.user.permissions.has("observation.read.all");
  if (
    !canTrace &&
    !canReadAll &&
    !ctx.user.permissions.has("observation.read.own")
  )
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const q = req.nextUrl.searchParams;
  const result = await evidenceRepository.list(
    {
      tenantId: ctx.user.tenantId,
      userId: ctx.user.id,
      canTrace,
      canReadAllObservations: canReadAll,
    },
    {
      facilityId: q.get("facilityId") ?? undefined,
      zoneId: q.get("zoneId") ?? undefined,
      zoneVersionId: q.get("zoneVersionId") ?? undefined,
      producerId: q.get("producerId") ?? undefined,
      purpose: q.get("purpose") ?? undefined,
      observationMode: q.get("observationMode") ?? undefined,
      claimType: q.get("claimType") ?? undefined,
      lifecycle: q.get("lifecycle") ?? undefined,
      artifactId: q.get("artifactId") ?? undefined,
      qualificationOutcome: q.get("qualificationOutcome") ?? undefined,
      representedFrom: date(q.get("representedFrom")),
      representedTo: date(q.get("representedTo")),
      establishedFrom: date(q.get("establishedFrom")),
      establishedTo: date(q.get("establishedTo")),
      limit: Number(q.get("limit") ?? 50),
      ...cursor(q.get("cursor")),
    },
  );
  return NextResponse.json(result);
}
export async function POST() {
  return NextResponse.json(
    { error: "Evidence can only be established by successful Qualification" },
    { status: 405, headers: { Allow: "GET" } },
  );
}
export const PATCH = POST;
export const PUT = POST;
export const DELETE = POST;
