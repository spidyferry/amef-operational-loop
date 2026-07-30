import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { analyticsService } from "@/modules/analytics";
export async function GET(r: NextRequest) {
  return withPermission(r, "analytics.read", async () =>
    NextResponse.json(analyticsService.metrics()),
  );
}
