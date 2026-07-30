import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { withPermission } from "@/modules/identity/application/route-guard";
import { ConfigurationService } from "@/modules/configuration/application";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  return withPermission(req, "configuration.read", async () =>
    NextResponse.json({
      configuration: await new ConfigurationService(prisma).listItems(),
    }),
  );
}
