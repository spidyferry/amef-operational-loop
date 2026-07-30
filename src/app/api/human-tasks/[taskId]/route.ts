import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { humanTaskService } from "@/modules/human-tasks";
export async function GET(
  req: NextRequest,
  { params }: { params: { taskId: string } },
) {
  return withPermission(req, "human_task.read.assigned", async (ctx) =>
    NextResponse.json({
      task: await humanTaskService.get(params.taskId, {
        tenantId: ctx.user.tenantId,
        actorUserId: ctx.user.id,
        assignedOnly: true,
      }),
    }),
  );
}
