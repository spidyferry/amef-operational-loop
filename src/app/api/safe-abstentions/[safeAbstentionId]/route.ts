import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { outcomeService } from "@/modules/reasoning";
export async function GET(
  req: NextRequest,
  { params }: { params: { safeAbstentionId: string } },
) {
  return withPermission(req, "trace.read", async (c) => {
    const x = await outcomeService.getSafeAbstention(
      params.safeAbstentionId,
      c.user.tenantId,
    );
    return x
      ? NextResponse.json(x)
      : NextResponse.json(
          { error: "Safe Abstention not found" },
          { status: 404 },
        );
  });
}
export async function POST() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}
export const PATCH = POST;
export const PUT = POST;
export const DELETE = POST;
