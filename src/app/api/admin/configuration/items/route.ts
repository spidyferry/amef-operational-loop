import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { withPermission } from "@/modules/identity/application/route-guard";
import { ConfigurationService } from "@/modules/configuration/application";
import { CONFIGURATION_CATEGORIES } from "@/modules/configuration/domain";

const schema = z.object({
  key: z
    .string()
    .min(2)
    .regex(/^[A-Z0-9_.-]+$/),
  category: z.enum(CONFIGURATION_CATEGORIES),
  description: z.string().optional(),
  dataType: z.string().min(1),
  required: z.boolean().optional(),
});
export async function GET(req: NextRequest) {
  return withPermission(req, "configuration.read", async () =>
    NextResponse.json({
      items: await new ConfigurationService(prisma).listItems(),
    }),
  );
}
export async function POST(req: NextRequest) {
  return withPermission(req, "configuration.manage", async (ctx) => {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success)
      return NextResponse.json(
        { error: "Invalid input", issues: parsed.error.flatten() },
        { status: 400 },
      );
    const item = await new ConfigurationService(prisma).createItem(parsed.data);
    await prisma.auditEvent.create({
      data: {
        actorId: ctx.user.id,
        actorType: "user",
        tenantId: ctx.user.tenantId,
        action: "configuration.item.created",
        resourceType: "configuration_item",
        resourceId: item.id,
        details: { key: item.key, category: item.category },
        occurredAt: new Date(),
      },
    });
    return NextResponse.json({ item }, { status: 201 });
  });
}
