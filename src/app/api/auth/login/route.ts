import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
/* eslint-disable-next-line no-restricted-imports -- auth route needs direct prisma access */
import { prisma } from "@/server/db";
import { verifyPassword } from "@/modules/identity/application/password";
import { SessionService } from "@/modules/identity/application/session-service";
import {
  getSessionCookieName,
  getCookieOptions,
} from "@/modules/identity/application/session";
import {
  checkRateLimit,
  recordFailedAttempt,
  clearAttempts,
} from "@/modules/identity/application/rate-limiter";
import type { RoleName } from "@/modules/identity/domain/permissions";
import { getPermissionsForRoles } from "@/modules/identity/domain/permissions";

export const dynamic = "force-dynamic";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 400 });
  }

  const { email, password } = parsed.data;
  const clientKey = `login:${email}:${req.headers.get("x-forwarded-for") ?? "unknown"}`;

  const rateCheck = checkRateLimit(clientKey);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Try again later." },
      { status: 429 },
    );
  }

  const user = await prisma.user.findFirst({
    where: { email: email.toLowerCase() },
    include: { userRoles: { include: { role: true } } },
  });

  if (!user || !user.passwordHash) {
    recordFailedAttempt(clientKey);
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  if (user.status !== "active") {
    recordFailedAttempt(clientKey);
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const passwordValid = await verifyPassword(password, user.passwordHash);
  if (!passwordValid) {
    recordFailedAttempt(clientKey);
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  clearAttempts(clientKey);

  const roles = user.userRoles.map((ur) => ur.role.name as RoleName);
  const permissions = getPermissionsForRoles(roles);

  const sessionService = new SessionService(prisma);
  const session = await sessionService.createSession({
    id: user.id,
    tenantId: user.tenantId,
    email: user.email,
    displayName: user.displayName,
    roles,
    permissions,
  });

  // Audit: login success
  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      actorType: "user",
      tenantId: user.tenantId,
      action: "auth.login.success",
      resourceType: "user",
      resourceId: user.id,
      occurredAt: new Date(),
    },
  });

  const response = NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      roles,
    },
  });

  response.cookies.set(
    getSessionCookieName(),
    session.cookieValue,
    getCookieOptions(),
  );

  return response;
}
