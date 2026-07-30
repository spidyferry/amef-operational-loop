import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { withPermission } from "@/modules/identity/application/route-guard";
export async function GET(
  req: NextRequest,
  { params }: { params: { itemId: string } },
) {
  return withPermission(req, "configuration.read", async () => {
    const item = await prisma.configurationItem.findUnique({
      where: { id: params.itemId },
      include: {
        versions: {
          orderBy: { versionNumber: "desc" },
          include: { approvals: true, activations: true },
        },
      },
    });
    return item
      ? NextResponse.json({ item })
      : NextResponse.json({ error: "Not found" }, { status: 404 });
  });
}
