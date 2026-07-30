import type { PrismaClient } from "@prisma/client";
import { createHash } from "crypto";
import {
  generateSessionId,
  createSessionCookieValue,
  parseSessionCookieValue,
  getSessionDurationMs,
} from "./session";
import type { AuthenticatedUser } from "./authorization-service";

const SESSION_DURATION = getSessionDurationMs();

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export interface CreatedSession {
  cookieValue: string;
  expiresAt: Date;
  userId: string;
}

export class SessionService {
  constructor(private readonly prisma: PrismaClient) {}

  async createSession(user: AuthenticatedUser): Promise<CreatedSession> {
    const sessionId = generateSessionId();
    const cookieValue = createSessionCookieValue(sessionId);
    const tokenHash = hashToken(sessionId);
    const expiresAt = new Date(Date.now() + SESSION_DURATION);

    await this.prisma.session.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return {
      cookieValue,
      expiresAt,
      userId: user.id,
    };
  }

  async validateSession(
    cookieValue: string,
  ): Promise<AuthenticatedUser | null> {
    const sessionId = parseSessionCookieValue(cookieValue);
    if (!sessionId) return null;

    const tokenHash = hashToken(sessionId);
    const session = await this.prisma.session.findUnique({
      where: { tokenHash },
      include: {
        user: {
          include: {
            userRoles: { include: { role: true } },
          },
        },
      },
    });

    if (!session) return null;
    if (session.revokedAt) return null;
    if (session.expiresAt < new Date()) return null;
    if (session.user.status !== "active") return null;

    const roles = session.user.userRoles.map(
      (ur: { role: { name: string } }) =>
        ur.role.name as AuthenticatedUser["roles"][number],
    );
    const { getPermissionsForRoles } = await import("../domain/permissions");
    const permissions = getPermissionsForRoles(roles);

    return {
      id: session.user.id,
      tenantId: session.user.tenantId,
      email: session.user.email,
      displayName: session.user.displayName,
      roles,
      permissions,
    };
  }

  async revokeSession(cookieValue: string): Promise<void> {
    const sessionId = parseSessionCookieValue(cookieValue);
    if (!sessionId) return;

    const tokenHash = hashToken(sessionId);
    await this.prisma.session.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllUserSessions(userId: string): Promise<void> {
    await this.prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async cleanExpiredSessions(): Promise<void> {
    await this.prisma.session.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  }
}
