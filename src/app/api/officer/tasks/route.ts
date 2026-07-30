import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { humanTaskService } from "@/modules/human-tasks";
export async function GET(req: NextRequest) {
  return withPermission(req, "human_task.read.assigned", async (ctx) =>
    NextResponse.json({
      tasks: await humanTaskService.list(
        { tenantId: ctx.user.tenantId, actorUserId: ctx.user.id },
        true,
        false,
      ),
    }),
  );
}
