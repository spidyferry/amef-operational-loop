import type { NextRequest } from "next/server";
import type { PrismaClient } from "@prisma/client";
import {
  AuthorizationService,
  type AuthContext,
  type AuthenticatedUser,
} from "./authorization-service";
import { SessionService } from "./session-service";
import { getSessionCookieName } from "./session";

export async function getAuthContext(
  req: NextRequest,
  prisma: PrismaClient,
): Promise<AuthContext | null> {
  const cookieName = getSessionCookieName();
  const cookieValue = req.cookies.get(cookieName)?.value;
  if (!cookieValue) return null;

  const sessionService = new SessionService(prisma);
  const user = await sessionService.validateSession(cookieValue);
  if (!user) return null;

  const requestId = req.headers.get("x-request-id") ?? undefined;
  const correlationId = req.headers.get("x-correlation-id") ?? undefined;

  return { user, requestId, correlationId };
}

export async function getAuthenticatedUser(
  req: NextRequest,
  prisma: PrismaClient,
): Promise<AuthenticatedUser | null> {
  const ctx = await getAuthContext(req, prisma);
  return ctx?.user ?? null;
}

export function createAuthzService(prisma: PrismaClient): AuthorizationService {
  return new AuthorizationService(prisma);
}
