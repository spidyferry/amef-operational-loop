export { PrismaUserRepository } from "./infrastructure/prisma-user-repository";
export type { UserRepository, UserRecord } from "./domain";
export { moduleDomain } from "./domain";
export {
  type RoleName,
  type Permission,
  ALL_ROLES,
  ALL_PERMISSIONS,
  ROLE_PERMISSIONS,
  getPermissionsForRoles,
  hasPermission,
} from "./domain/permissions";
export { hashPassword, verifyPassword } from "./application/password";
export {
  type SessionData,
  getSessionCookieName,
  getCookieOptions,
  getExpiredCookieOptions,
  isSecureCookie,
  createSessionCookieValue,
  parseSessionCookieValue,
} from "./application/session";
export { SessionService } from "./application/session-service";
export {
  AuthorizationService,
  AuthorizationError,
  AuthenticationError,
  type AuthenticatedUser,
  type AuthContext,
} from "./application/authorization-service";
export {
  getAuthContext,
  getAuthenticatedUser,
  createAuthzService,
} from "./application/auth-context";
export {
  checkRateLimit,
  recordFailedAttempt,
  clearAttempts,
  resetRateLimitStore,
} from "./application/rate-limiter";
export { moduleApplication } from "./application";
export { moduleInfrastructure } from "./infrastructure";
export { moduleApi } from "./api";
