import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { getAuthContext } from "@/modules/identity/application/auth-context";
import {
  AuthorizationService,
  type AuthContext,
} from "@/modules/identity/application/authorization-service";
import type { Permission } from "@/modules/identity/domain/permissions";

export async function withPermission(
  req: NextRequest,
  permission: Permission,
  handler: (ctx: AuthContext) => Promise<NextResponse>,
): Promise<NextResponse> {
  const ctx = await getAuthContext(req, prisma);
  const authz = new AuthorizationService(prisma);

  try {
    authz.requirePermission(ctx, permission);
  } catch {
    if (ctx) {
      await prisma.auditEvent.create({
        data: {
          actorId: ctx.user.id,
          actorType: "user",
          tenantId: ctx.user.tenantId,
          action: "auth.unauthorized",
          resourceType: "admin",
          details: { permission },
          occurredAt: new Date(),
        },
      });
    }
    if (!ctx) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return handler(ctx!);
}
