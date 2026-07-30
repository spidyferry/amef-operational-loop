import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { prisma } from "@/lib/prisma";
export async function GET(
  r: NextRequest,
  { params }: { params: { ruleId: string } },
) {
  return withPermission(r, "conformance.read", async () =>
    NextResponse.json(
      await prisma.conformanceRule.findUnique({
        where: { id: params.ruleId },
        include: { versions: true },
      }),
    ),
  );
}
