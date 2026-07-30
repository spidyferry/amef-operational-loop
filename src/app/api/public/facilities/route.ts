import { NextRequest } from "next/server";
import { publicMonitorService } from "@/server/public-monitor";
import {
  publicJson,
  queryFrom,
} from "@/modules/publication/application/public-http";
export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  const payload = await publicMonitorService.listFacilities(queryFrom(request));
  return publicJson(request, {
    facilities: payload.items,
    pagination: {
      page: payload.page,
      page_size: payload.page_size,
      total: payload.total,
      total_pages: payload.total_pages,
    },
  });
}
