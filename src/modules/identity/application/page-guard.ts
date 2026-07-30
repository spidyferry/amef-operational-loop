import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

import { prisma } from "@/server/db";

import {
  AuthorizationService,
  type AuthContext,
} from "./authorization-service";
import { getSessionCookieName } from "./session";
import { SessionService } from "./session-service";
import type { Permission } from "../domain/permissions";

export async function requireAuthenticatedPage(): Promise<AuthContext> {
  const token = cookies().get(getSessionCookieName())?.value;

  if (!token) {
    redirect("/login");
  }

  const user = await new SessionService(prisma).validateSession(token);

  if (!user) {
    redirect("/login");
  }

  return {
    user,
    requestId: headers().get("x-request-id") ?? undefined,
    correlationId: headers().get("x-correlation-id") ?? undefined,
  };
}

export async function requirePagePermission(
  permission: Permission,
): Promise<AuthContext> {
  const context = await requireAuthenticatedPage();

  try {
    new AuthorizationService(prisma).requirePermission(context, permission);
  } catch {
    redirect("/unauthorized");
  }

  return context;
}
