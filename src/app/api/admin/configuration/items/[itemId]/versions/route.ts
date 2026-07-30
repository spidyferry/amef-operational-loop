import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { withPermission } from "@/modules/identity/application/route-guard";
import { ConfigurationService } from "@/modules/configuration/application";
import { CONFIGURATION_SCOPES } from "@/modules/configuration/domain";
const schema = z
  .object({
    value: z.unknown(),
    scopeType: z.enum(CONFIGURATION_SCOPES),
    scopeId: z.string().optional(),
    environment: z.string().optional(),
    process: z.string().optional(),
    purpose: z.string().optional(),
    sourceClass: z.string().optional(),
    effectiveFrom: z.coerce.date(),
    effectiveUntil: z.coerce.date().optional(),
  })
  .refine((x) => !x.effectiveUntil || x.effectiveUntil > x.effectiveFrom, {
    message: "effectiveUntil must follow effectiveFrom",
  });
export async function POST(
  req: NextRequest,
  { params }: { params: { itemId: string } },
) {
  return withPermission(req, "configuration.manage", async (ctx) => {
    const p = schema.safeParse(await req.json());
    if (!p.success)
      return NextResponse.json(
        { error: "Invalid input", issues: p.error.flatten() },
        { status: 400 },
      );
    try {
      const version = await new ConfigurationService(prisma).createVersion(
        params.itemId,
        { ...p.data, value: p.data.value as never, actorId: ctx.user.id },
      );
      return NextResponse.json({ version }, { status: 201 });
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "Failed" },
        { status: 409 },
      );
    }
  });
}
