import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { publicationService } from "@/modules/publication";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  const zoneId = req.nextUrl.searchParams.get("zoneId");
  if (zoneId) {
    const x = await publicationService.current(zoneId);
    return x
      ? NextResponse.json(x)
      : NextResponse.json({ error: "Zone not found" }, { status: 404 });
  }
  const zones = await prisma.parkingZone.findMany({
    where: { lifecycleStatus: "ACTIVE" },
    select: { id: true },
  });
  return NextResponse.json({
    statuses: await Promise.all(
      zones.map((z) => publicationService.current(z.id)),
    ),
  });
}
