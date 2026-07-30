import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { withPermission } from "@/modules/identity/application/route-guard";
import { ConfigurationService } from "@/modules/configuration/application";
export async function GET(
  req: NextRequest,
  { params }: { params: { bundleId: string } },
) {
  return withPermission(req, "configuration.read", async () => {
    const bundle = await new ConfigurationService(prisma).getBundle(
      params.bundleId,
    );
    return bundle
      ? NextResponse.json({ bundle })
      : NextResponse.json({ error: "Not found" }, { status: 404 });
  });
}
