import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { withPermission } from "@/modules/identity/application/route-guard";
import { ConfigurationService } from "@/modules/configuration/application";
const schema = z.object({
  tenantId: z.string().optional(),
  environment: z.string().default("development"),
  facilityId: z.string().optional(),
  zoneId: z.string().optional(),
  process: z.string().optional(),
  purpose: z.string().optional(),
  sourceClass: z.string().optional(),
  referenceTime: z.coerce.date().default(() => new Date()),
  keys: z.array(z.string()).optional(),
  createBundle: z.boolean().default(false),
  bundleName: z.string().optional(),
});
export async function POST(req: NextRequest) {
  return withPermission(req, "configuration.read", async (ctx) => {
    const p = schema.safeParse(await req.json());
    if (!p.success)
      return NextResponse.json(
        { error: "Invalid input", issues: p.error.flatten() },
        { status: 400 },
      );
    try {
      const service = new ConfigurationService(prisma);
      const context = {
        ...p.data,
        tenantId: p.data.tenantId ?? ctx.user.tenantId,
      };
      if (p.data.createBundle)
        return NextResponse.json({
          bundle: await service.createBundle(
            p.data.bundleName ??
              `Resolved ${p.data.referenceTime.toISOString()}`,
            context,
            p.data.keys,
          ),
        });
      return NextResponse.json({
        resolved: await service.resolve(context, p.data.keys),
      });
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "Resolution failed" },
        { status: 422 },
      );
    }
  });
}
