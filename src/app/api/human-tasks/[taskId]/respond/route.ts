import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { humanTaskService } from "@/modules/human-tasks";
export async function POST(
  req: NextRequest,
  { params }: { params: { taskId: string } },
) {
  return withPermission(req, "human_task.respond", async (ctx) =>
    NextResponse.json(
      await humanTaskService.respondPhysical(params.taskId, await req.json(), {
        tenantId: ctx.user.tenantId,
        actorUserId: ctx.user.id,
        assignedOnly: true,
      }),
    ),
  );
}
