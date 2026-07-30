import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { humanTaskService, HumanTaskError } from "@/modules/human-tasks";
const err = (e: unknown) =>
  e instanceof HumanTaskError
    ? NextResponse.json(
        { error: e.message, code: e.code },
        { status: e.status },
      )
    : NextResponse.json(
        { error: "Human task operation failed" },
        { status: 500 },
      );
export async function POST(req: NextRequest) {
  return withPermission(req, "validation.perform", async (ctx) => {
    try {
      return NextResponse.json(
        {
          task: await humanTaskService.create(await req.json(), {
            tenantId: ctx.user.tenantId,
            actorUserId: ctx.user.id,
          }),
        },
        { status: 201 },
      );
    } catch (e) {
      return err(e);
    }
  });
}
export async function GET(req: NextRequest) {
  return withPermission(req, "trace.read", async (ctx) =>
    NextResponse.json({
      tasks: await humanTaskService.list({
        tenantId: ctx.user.tenantId,
        actorUserId: ctx.user.id,
      }),
    }),
  );
}
