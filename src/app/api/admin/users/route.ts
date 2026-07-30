import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
/* eslint-disable-next-line no-restricted-imports -- admin user management route */
import { prisma } from "@/server/db";
import { getAuthContext } from "@/modules/identity/application/auth-context";
import { AuthorizationService } from "@/modules/identity/application/authorization-service";
import { hashPassword } from "@/modules/identity/application/password";
import { SessionService } from "@/modules/identity/application/session-service";

export const dynamic = "force-dynamic";

const createUserSchema = z.object({
  email: z.string().email(),
  displayName: z.string().min(1),
  password: z.string().min(8),
  roleNames: z.array(z.string()).min(1),
  tenantId: z.string().uuid().optional(),
});

export async function GET(req: NextRequest) {
  const ctx = await getAuthContext(req, prisma);
  const authz = new AuthorizationService(prisma);

  try {
    authz.requirePermission(ctx, "facility.manage");
  } catch {
    if (ctx) {
      await prisma.auditEvent.create({
        data: {
          actorId: ctx.user.id,
          actorType: "user",
          tenantId: ctx.user.tenantId,
          action: "auth.unauthorized",
          resourceType: "user",
          occurredAt: new Date(),
        },
      });
    }
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    where: { tenantId: ctx!.user.tenantId },
    include: { userRoles: { include: { role: true } } },
    orderBy: { displayName: "asc" },
  });

  return NextResponse.json({
    users: users.map((u) => ({
      id: u.id,
      email: u.email,
      displayName: u.displayName,
      status: u.status,
      roles: u.userRoles.map((ur) => ur.role.name),
      lastLoginAt: u.lastLoginAt?.toISOString() ?? null,
      createdAt: u.createdAt.toISOString(),
    })),
  });
}

export async function POST(req: NextRequest) {
  const ctx = await getAuthContext(req, prisma);
  const authz = new AuthorizationService(prisma);

  try {
    authz.requirePermission(ctx, "facility.manage");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );
  }

  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { email, displayName, password, roleNames, tenantId } = parsed.data;
  const targetTenantId = tenantId ?? ctx!.user.tenantId;

  authz.requireTenantScope(ctx!, targetTenantId);

  const existing = await prisma.user.findUnique({
    where: {
      tenantId_email: { tenantId: targetTenantId, email: email.toLowerCase() },
    },
  });

  if (existing) {
    return NextResponse.json({ error: "User already exists" }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      tenantId: targetTenantId,
      email: email.toLowerCase(),
      displayName,
      passwordHash,
      status: "active",
    },
  });

  for (const roleName of roleNames) {
    const role = await prisma.role.findUnique({ where: { name: roleName } });
    if (role) {
      await prisma.userRole.create({
        data: { userId: user.id, roleId: role.id },
      });
    }
  }

  await prisma.auditEvent.create({
    data: {
      actorId: ctx!.user.id,
      actorType: "user",
      tenantId: ctx!.user.tenantId,
      action: "user.created",
      resourceType: "user",
      resourceId: user.id,
      details: { email: user.email, displayName, roles: roleNames },
      occurredAt: new Date(),
    },
  });

  return NextResponse.json(
    {
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        status: user.status,
      },
    },
    { status: 201 },
  );
}

export async function PATCH(req: NextRequest) {
  const ctx = await getAuthContext(req, prisma);
  const authz = new AuthorizationService(prisma);

  try {
    authz.requirePermission(ctx, "facility.manage");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );
  }

  const patchSchema = z.object({
    userId: z.string().uuid(),
    action: z.enum([
      "disable",
      "enable",
      "resetPassword",
      "assignRole",
      "removeRole",
    ]),
    password: z.string().min(8).optional(),
    roleName: z.string().optional(),
  });

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { userId, action, password, roleName } = parsed.data;

  const targetUser = await prisma.user.findUnique({ where: { id: userId } });
  if (!targetUser) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  authz.requireTenantScope(ctx!, targetUser.tenantId);

  switch (action) {
    case "disable": {
      await prisma.user.update({
        where: { id: userId },
        data: { status: "disabled", disabledAt: new Date() },
      });
      const sessionService = new SessionService(prisma);
      await sessionService.revokeAllUserSessions(userId);
      await prisma.auditEvent.create({
        data: {
          actorId: ctx!.user.id,
          actorType: "user",
          tenantId: ctx!.user.tenantId,
          action: "user.disabled",
          resourceType: "user",
          resourceId: userId,
          occurredAt: new Date(),
        },
      });
      break;
    }
    case "enable": {
      await prisma.user.update({
        where: { id: userId },
        data: { status: "active", disabledAt: null },
      });
      await prisma.auditEvent.create({
        data: {
          actorId: ctx!.user.id,
          actorType: "user",
          tenantId: ctx!.user.tenantId,
          action: "user.enabled",
          resourceType: "user",
          resourceId: userId,
          occurredAt: new Date(),
        },
      });
      break;
    }
    case "resetPassword": {
      if (!password) {
        return NextResponse.json(
          { error: "Password required for reset" },
          { status: 400 },
        );
      }
      const newHash = await hashPassword(password);
      await prisma.user.update({
        where: { id: userId },
        data: { passwordHash: newHash },
      });
      const sessionService = new SessionService(prisma);
      await sessionService.revokeAllUserSessions(userId);
      await prisma.auditEvent.create({
        data: {
          actorId: ctx!.user.id,
          actorType: "user",
          tenantId: ctx!.user.tenantId,
          action: "user.password_reset",
          resourceType: "user",
          resourceId: userId,
          occurredAt: new Date(),
        },
      });
      break;
    }
    case "assignRole": {
      if (!roleName) {
        return NextResponse.json(
          { error: "Role name required" },
          { status: 400 },
        );
      }
      const role = await prisma.role.findUnique({ where: { name: roleName } });
      if (!role) {
        return NextResponse.json({ error: "Role not found" }, { status: 404 });
      }
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId, roleId: role.id } },
        create: { userId, roleId: role.id },
        update: {},
      });
      await prisma.auditEvent.create({
        data: {
          actorId: ctx!.user.id,
          actorType: "user",
          tenantId: ctx!.user.tenantId,
          action: "user.role_assigned",
          resourceType: "user",
          resourceId: userId,
          details: { role: roleName },
          occurredAt: new Date(),
        },
      });
      break;
    }
    case "removeRole": {
      if (!roleName) {
        return NextResponse.json(
          { error: "Role name required" },
          { status: 400 },
        );
      }
      const role = await prisma.role.findUnique({ where: { name: roleName } });
      if (!role) {
        return NextResponse.json({ error: "Role not found" }, { status: 404 });
      }
      await prisma.userRole.deleteMany({
        where: { userId, roleId: role.id },
      });
      await prisma.auditEvent.create({
        data: {
          actorId: ctx!.user.id,
          actorType: "user",
          tenantId: ctx!.user.tenantId,
          action: "user.role_removed",
          resourceType: "user",
          resourceId: userId,
          details: { role: roleName },
          occurredAt: new Date(),
        },
      });
      break;
    }
  }

  return NextResponse.json({ success: true });
}
