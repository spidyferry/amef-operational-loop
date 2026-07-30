import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { prisma } from "@/lib/prisma";
export async function POST(r: NextRequest) {
  return withPermission(r, "audit.export", async (c) => {
    const body = await r.json();
    return NextResponse.json(
      await prisma.auditExport.create({
        data: {
          tenantId: c.user.tenantId,
          requestedBy: c.user.id,
          format: body.format ?? "JSONL",
          filters: body.filters ?? {},
          privacyClassification: "RESTRICTED",
          status: "PENDING",
        },
      }),
      { status: 201 },
    );
  });
}
