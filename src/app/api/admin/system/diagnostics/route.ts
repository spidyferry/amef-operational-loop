import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { diagnostics } from "@/modules/hardening/application/services";
export async function GET(req: NextRequest) {
  return withPermission(req, "audit.read", async () =>
    NextResponse.json(await diagnostics(), {
      headers: { "Cache-Control": "no-store" },
    }),
  );
}
