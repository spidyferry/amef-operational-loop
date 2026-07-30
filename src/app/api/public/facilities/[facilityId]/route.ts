import { NextRequest } from "next/server";
import { publicMonitorService } from "@/server/public-monitor";
import { publicJson } from "@/modules/publication/application/public-http";
export const dynamic = "force-dynamic";
export async function GET(
  request: NextRequest,
  { params }: { params: { facilityId: string } },
) {
  const service = publicMonitorService;
  const facility = await service.facility(params.facilityId);
  if (!facility)
    return publicJson(request, { error: "Facility not found" }, 404);
  const zones = await service.zones(params.facilityId, { pageSize: 50 });
  return publicJson(request, { facility, zones: zones?.items ?? [] });
}
