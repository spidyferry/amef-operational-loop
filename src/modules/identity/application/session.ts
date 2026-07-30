import { createHmac, randomBytes, timingSafeEqual } from "crypto";

const SESSION_COOKIE_NAME = "parkease_session";
const SESSION_DURATION_MS = 24 * 60 * 60 * 1000;

export interface SessionData {
  userId: string;
  tenantId: string;
  email: string;
  displayName: string;
  roles: string[];
  expiresAt: number;
}

export interface SessionPayload {
  sessionId: string;
  signature: string;
}

function sign(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("hex");
}

function createSessionToken(sessionId: string, secret: string): string {
  const sig = sign(sessionId, secret);
  return `${sessionId}.${sig}`;
}

function parseSessionToken(token: string, secret: string): string | null {
  const dot = token.lastIndexOf(".");
  if (dot < 1) return null;
  const sessionId = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expectedSig = sign(sessionId, secret);
  const a = Buffer.from(sig, "hex");
  const b = Buffer.from(expectedSig, "hex");
  if (a.length !== b.length) return null;
  if (!timingSafeEqual(a, b)) return null;
  return sessionId;
}

export function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return secret;
}

// export function isSecureCookie(): boolean {
//   return process.env.NODE_ENV === "production";
// }
export function isSecureCookie(): boolean {
  if (process.env.SESSION_COOKIE_SECURE !== undefined) {
    return process.env.SESSION_COOKIE_SECURE === "true";
  }

  const appUrl = process.env.APP_URL;

  if (appUrl) {
    try {
      return new URL(appUrl).protocol === "https:";
    } catch {
      return false;
    }
  }

  return process.env.NODE_ENV === "production";
}

export function getSessionCookieName(): string {
  return SESSION_COOKIE_NAME;
}

export function getSessionDurationMs(): number {
  return SESSION_DURATION_MS;
}

export function createSessionCookieValue(sessionId: string): string {
  return createSessionToken(sessionId, getAuthSecret());
}

export function parseSessionCookieValue(value: string): string | null {
  return parseSessionToken(value, getAuthSecret());
}

export function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isSecureCookie(),
    path: "/",
    maxAge: Math.floor(SESSION_DURATION_MS / 1000),
  };
}

export function getExpiredCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isSecureCookie(),
    path: "/",
    maxAge: 0,
  };
}

export function generateSessionId(): string {
  return randomBytes(32).toString("hex");
}
