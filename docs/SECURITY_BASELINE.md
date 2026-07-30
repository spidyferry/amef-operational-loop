# Security Baseline — ParkEase AMEF Reference Implementation

## Overview

This document defines the security controls implemented in ParkEase. All controls work within Docker without cloud dependencies.

## Authentication Security

- **Password hashing:** bcryptjs (12 salt rounds, pure JavaScript)
- **Session tokens:** HMAC-signed using AUTH_SECRET
- **Session storage:** PostgreSQL with token hash (not raw token)
- **Cookie flags:** HttpOnly, SameSite=lax, Secure in production
- **Session expiration:** 24 hours
- **Rate limiting:** 5 attempts per 60s, 15-minute lockout

## Authorization Security

- **Server-side enforcement:** all API routes check permissions server-side
- **Tenant isolation:** users can only access data within their tenant
- **Resource ownership:** checked for user-scoped resources
- **UI checks are advisory only** — never the sole security boundary

## Input Validation

- **Zod schemas** validate all API request bodies
- **SQL injection:** Prisma parameterized queries (no raw SQL in application code)
- **XSS:** React escapes output, no dangerouslySetInnerHTML used

## Credential Handling

- Passwords are never returned by any API
- Password hashes are never logged
- API keys are stored as hashes only
- No hardcoded credentials in source code
- Demo credentials come from environment variables

## Audit Trail

All privileged actions are recorded as audit events:

| Event                 | Trigger                     |
| --------------------- | --------------------------- |
| `auth.login.success`  | Successful login            |
| `auth.logout`         | User logout                 |
| `auth.unauthorized`   | Unauthorized access attempt |
| `user.created`        | New user created            |
| `user.disabled`       | User disabled               |
| `user.enabled`        | User enabled                |
| `user.password_reset` | Password reset              |
| `user.role_assigned`  | Role assigned               |
| `user.role_removed`   | Role removed                |

Audit events never contain passwords, tokens, or secrets.

## Error Handling

- **No stack traces in production responses**
- Technical errors return generic "Internal server error"
- Detailed errors logged server-side only
- Client errors (validation, authorization) return specific messages

## CSRF Protection

- `SameSite=lax` cookies prevent cross-site form submission
- Next.js App Router provides built-in CSRF protection for server actions

## Session Invalidation

- User disable → all sessions revoked
- Password reset → all sessions revoked
- Logout → current session revoked
- Expired sessions are not valid

## Logging

- Logs are sanitized — no passwords, tokens, or secrets
- Request IDs and correlation IDs are propagated for tracing
- Audit events are append-only (never modified or deleted)
