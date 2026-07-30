import { NextRequest } from "next/server";
import { publicMonitorService } from "@/server/public-monitor";
import {
  publicJson,
  queryFrom,
} from "@/modules/publication/application/public-http";
export const dynamic = "force-dynamic";
export async function GET(
  request: NextRequest,
  { params }: { params: { facilityId: string } },
) {
  const payload = await publicMonitorService.zones(
    params.facilityId,
    queryFrom(request),
  );
  if (!payload)
    return publicJson(request, { error: "Facility not found" }, 404);
  return publicJson(request, {
    facility: payload.facility,
    zones: payload.items,
    pagination: {
      page: payload.page,
      page_size: payload.page_size,
      total: payload.total,
      total_pages: payload.total_pages,
    },
  });
}
