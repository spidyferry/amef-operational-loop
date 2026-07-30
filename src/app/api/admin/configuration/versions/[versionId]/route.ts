import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { withPermission } from "@/modules/identity/application/route-guard";
export async function GET(
  req: NextRequest,
  { params }: { params: { versionId: string } },
) {
  return withPermission(req, "configuration.read", async () => {
    const version = await prisma.configurationVersion.findUnique({
      where: { id: params.versionId },
      include: { item: true, approvals: true, activations: true },
    });
    return version
      ? NextResponse.json({ version })
      : NextResponse.json({ error: "Not found" }, { status: 404 });
  });
}
