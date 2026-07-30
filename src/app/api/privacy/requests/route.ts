import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { withPermission } from "@/modules/identity/application/route-guard";
import { privacyRequestSchema } from "@/modules/hardening/domain/security";
import { prisma } from "@/lib/prisma";
import { hash } from "@/modules/hardening/application/runtime";
export async function POST(req: NextRequest) {
  return withPermission(req, "observation.read.own", async (c) => {
    const p = privacyRequestSchema.parse(await req.json());
    return NextResponse.json(
      await prisma.dataSubjectRequest.create({
        data: {
          tenantId: c.user.tenantId,
          requesterUserId: c.user.id,
          type: p.type,
          status: "SUBMITTED",
          reason: p.reason,
          scope: p.scope as Prisma.InputJsonValue,
          integrityHash: hash(p),
        },
      }),
      { status: 201 },
    );
  });
}
