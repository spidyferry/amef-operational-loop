import type { PrismaClient } from "@prisma/client";
import type { Permission, RoleName } from "../domain/permissions";
import { getPermissionsForRoles } from "../domain/permissions";

export interface AuthenticatedUser {
  id: string;
  tenantId: string;
  email: string;
  displayName: string;
  roles: RoleName[];
  permissions: Set<Permission>;
}

export interface AuthContext {
  user: AuthenticatedUser;
  requestId?: string;
  correlationId?: string;
}

export class AuthorizationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthorizationError";
  }
}

export class AuthenticationError extends Error {
  constructor(message: string = "Authentication required") {
    super(message);
    this.name = "AuthenticationError";
  }
}

export class AuthorizationService {
  constructor(private readonly prisma: PrismaClient) {}

  async getUserById(userId: string): Promise<AuthenticatedUser | null> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: { role: true },
        },
      },
    });

    if (!user) return null;
    if (user.status !== "active") return null;

    const roles = user.userRoles.map((ur) => ur.role.name as RoleName);
    const permissions = getPermissionsForRoles(roles);

    return {
      id: user.id,
      tenantId: user.tenantId,
      email: user.email,
      displayName: user.displayName,
      roles,
      permissions,
    };
  }

  requireAuthenticatedUser(ctx: AuthContext | null): AuthContext {
    if (!ctx?.user) throw new AuthenticationError();
    return ctx;
  }

  requirePermission(
    ctx: AuthContext | null,
    permission: Permission,
  ): AuthContext {
    const authCtx = this.requireAuthenticatedUser(ctx);
    if (!authCtx.user.permissions.has(permission)) {
      throw new AuthorizationError(`Missing permission: ${permission}`);
    }
    return authCtx;
  }

  requireTenantScope(ctx: AuthContext, tenantId: string): void {
    if (ctx.user.tenantId !== tenantId) {
      throw new AuthorizationError("Tenant mismatch");
    }
  }

  requireFacilityScope(ctx: AuthContext, facilityTenantId: string): void {
    this.requireTenantScope(ctx, facilityTenantId);
  }

  requireResourceOwnership(ctx: AuthContext, resourceOwnerId: string): void {
    if (ctx.user.id !== resourceOwnerId) {
      if (!ctx.user.permissions.has("observation.read.all")) {
        throw new AuthorizationError("Not resource owner");
      }
    }
  }

  isServiceActor(ctx: AuthContext): boolean {
    return ctx.user.roles.includes("SYSTEM_SERVICE");
  }
}
