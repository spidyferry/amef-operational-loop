import { NextRequest } from "next/server";
import { publicMonitorService } from "@/server/public-monitor";
import { publicJson } from "@/modules/publication/application/public-http";
export const dynamic = "force-dynamic";
export async function GET(
  request: NextRequest,
  { params }: { params: { facilityId: string; zoneId: string } },
) {
  const payload = await publicMonitorService.currentStatus(
    params.facilityId,
    params.zoneId,
  );
  return payload
    ? publicJson(request, payload)
    : publicJson(request, { error: "Zone not found" }, 404);
}
