import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { securityStatus } from "@/modules/hardening/application/services";
export async function GET(req: NextRequest) {
  return withPermission(req, "audit.read", async () =>
    NextResponse.json(await securityStatus()),
  );
}
