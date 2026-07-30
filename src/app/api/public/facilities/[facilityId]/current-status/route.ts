import { NextRequest } from "next/server";
import { publicMonitorService } from "@/server/public-monitor";
import { publicJson } from "@/modules/publication/application/public-http";
export const dynamic = "force-dynamic";
export async function GET(
  request: NextRequest,
  { params }: { params: { facilityId: string } },
) {
  const payload = await publicMonitorService.zones(params.facilityId, {
    pageSize: 50,
  });
  if (!payload)
    return publicJson(request, { error: "Facility not found" }, 404);
  return publicJson(request, {
    facility: payload.facility,
    statuses: payload.items.map((zone) => ({
      zone: { id: zone.id, name: zone.name },
      ...zone.status,
    })),
  });
}
