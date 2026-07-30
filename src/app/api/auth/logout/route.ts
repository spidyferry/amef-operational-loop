import { NextRequest, NextResponse } from "next/server";
/* eslint-disable-next-line no-restricted-imports -- auth route needs direct prisma access */
import { prisma } from "@/server/db";
import {
  getSessionCookieName,
  getExpiredCookieOptions,
} from "@/modules/identity/application/session";
import { SessionService } from "@/modules/identity/application/session-service";
import { getAuthContext } from "@/modules/identity/application/auth-context";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const cookieName = getSessionCookieName();
  const cookieValue = req.cookies.get(cookieName)?.value;

  const ctx = await getAuthContext(req, prisma);

  if (ctx && cookieValue) {
    const sessionService = new SessionService(prisma);
    await sessionService.revokeSession(cookieValue);

    // Audit: logout
    await prisma.auditEvent.create({
      data: {
        actorId: ctx.user.id,
        actorType: "user",
        tenantId: ctx.user.tenantId,
        action: "auth.logout",
        resourceType: "user",
        resourceId: ctx.user.id,
        occurredAt: new Date(),
      },
    });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(cookieName, "", getExpiredCookieOptions());
  return response;
}
