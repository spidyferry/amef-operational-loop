import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { conformanceService } from "@/modules/conformance";
export async function GET(r: NextRequest) {
  return withPermission(r, "conformance.read", async () =>
    NextResponse.json(await conformanceService.scenarios()),
  );
}
