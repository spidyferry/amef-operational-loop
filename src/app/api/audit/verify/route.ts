import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { auditIntegrityService } from "@/modules/traceability";
export async function POST(r: NextRequest) {
  return withPermission(r, "audit.verify", async (c) =>
    NextResponse.json(await auditIntegrityService.verify(c.user.tenantId)),
  );
}
