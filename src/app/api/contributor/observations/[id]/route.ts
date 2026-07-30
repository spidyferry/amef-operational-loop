import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { technicalIntakeService } from "@/modules/observations";
export const dynamic = "force-dynamic";
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  return withPermission(req, "observation.read.own", async (ctx) => {
    const row = await technicalIntakeService.get(params.id, ctx.user.tenantId);
    const owned = row.submissions.some((s) => s.actorUserId === ctx.user.id);
    return owned
      ? NextResponse.json({ observation: row })
      : NextResponse.json({ error: "Not found" }, { status: 404 });
  });
}
