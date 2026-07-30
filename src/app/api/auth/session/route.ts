import { NextRequest, NextResponse } from "next/server";
/* eslint-disable-next-line no-restricted-imports -- auth route needs direct prisma access */
import { prisma } from "@/server/db";
import { getAuthContext } from "@/modules/identity/application/auth-context";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const ctx = await getAuthContext(req, prisma);

  if (!ctx) {
    return NextResponse.json({ authenticated: false }, { status: 200 });
  }

  return NextResponse.json({
    authenticated: true,
    user: {
      id: ctx.user.id,
      email: ctx.user.email,
      displayName: ctx.user.displayName,
      roles: ctx.user.roles,
      permissions: Array.from(ctx.user.permissions),
    },
  });
}
