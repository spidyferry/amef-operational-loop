# Authentication — ParkEase AMEF Reference Implementation

## Overview

ParkEase uses a custom session-based authentication system built on Next.js App Router. No cloud auth provider is required — the system works entirely within Docker.

## Authentication Flow

1. User submits email + password to `POST /api/auth/login`
2. Server validates credentials against bcrypt hash in database
3. Server creates a session record with HMAC-signed token
4. Session token set as HttpOnly cookie
5. Client redirects to admin or requested page

## Password Hashing

- **Library:** `bcryptjs` (pure JavaScript, no native dependencies)
- **Salt rounds:** 12
- Passwords are never returned by any API endpoint
- Password hashes are never logged

## Session Management

- **Cookie name:** `parkease_session`
- **HttpOnly:** yes
- **SameSite:** lax
- **Secure:** true in production, false in development
- **Duration:** 24 hours
- **Storage:** PostgreSQL `session` table with token hash
- **Token:** HMAC-signed using `AUTH_SECRET`

## Session Invalidation

- On logout: session record is revoked
- On user disable: all user sessions are revoked
- On password reset: all user sessions are revoked
- Expired sessions are cleaned up periodically

## Login Rate Limiting

- **Max attempts:** 5 per 60 seconds per identifier
- **Lock duration:** 15 minutes after max attempts
- **Storage:** in-memory (sufficient for single-instance deployment)
- No Redis required

## Disabled User Handling

- Disabled users cannot log in (returns generic "Invalid credentials")
- Existing sessions of disabled users are revoked immediately
- User status tracked in `user.status` field

## Demo Accounts

Created by idempotent seed from environment variables:

| Role                 | Email (default)            | Env vars                                          |
| -------------------- | -------------------------- | ------------------------------------------------- |
| Administrator        | admin@parkease.local       | SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD             |
| Contributor          | contributor@parkease.local | SEED_CONTRIBUTOR_EMAIL, SEED_CONTRIBUTOR_PASSWORD |
| Parking Officer      | officer@parkease.local     | SEED_OFFICER_EMAIL, SEED_OFFICER_PASSWORD         |
| Researcher           | researcher@parkease.local  | SEED_RESEARCHER_EMAIL, SEED_RESEARCHER_PASSWORD   |
| Conformance Assessor | conformance@parkease.local | SEED_CONFORMANCE_EMAIL, SEED_CONFORMANCE_PASSWORD |

**WARNING:** Demo passwords must be changed for non-development use.

## CSRF Protection

Next.js App Router handles CSRF tokens for server actions. API routes use `SameSite=lax` cookies which provide CSRF protection for cross-origin requests.

## Environment Variables

| Variable                  | Required | Description                                      |
| ------------------------- | -------- | ------------------------------------------------ |
| AUTH_SECRET               | yes      | HMAC signing secret for session tokens           |
| SEED_ADMIN_EMAIL          | no       | Demo admin email (default: admin@parkease.local) |
| SEED_ADMIN_PASSWORD       | yes      | Demo admin password                              |
| SEED_CONTRIBUTOR_EMAIL    | no       | Demo contributor email                           |
| SEED_CONTRIBUTOR_PASSWORD | yes      | Demo contributor password                        |
| SEED_OFFICER_EMAIL        | no       | Demo officer email                               |
| SEED_OFFICER_PASSWORD     | yes      | Demo officer password                            |
| SEED_RESEARCHER_EMAIL     | no       | Demo researcher email                            |
| SEED_RESEARCHER_PASSWORD  | yes      | Demo researcher password                         |
| SEED_CONFORMANCE_EMAIL    | no       | Demo conformance assessor email                  |
| SEED_CONFORMANCE_PASSWORD | yes      | Demo conformance assessor password               |
