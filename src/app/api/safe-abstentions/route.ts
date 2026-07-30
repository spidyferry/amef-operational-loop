import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { outcomeService } from "@/modules/reasoning";
export async function GET(req: NextRequest) {
  return withPermission(req, "trace.read", async (c) =>
    NextResponse.json(
      await outcomeService.listSafeAbstentions(c.user.tenantId),
    ),
  );
}
export async function POST() {
  return NextResponse.json(
    { error: "Safe Abstentions are created only by Reasoning completion" },
    { status: 405 },
  );
}
