# UI Architecture — ParkEase AMEF Reference Implementation

## Overview

ParkEase uses Next.js App Router with route groups to organize five distinct application areas. Each area has its own layout, navigation, and permission-gated content.

## Route Groups

| Group           | Prefix        | Layout            | Auth Required |
| --------------- | ------------- | ----------------- | ------------- |
| `(public)`      | `/`           | Public shell      | No            |
| `(contributor)` | `/contribute` | Contributor shell | Yes           |
| `(officer)`     | `/officer`    | Officer shell     | Yes           |
| `(admin)`       | `/admin`      | Admin shell       | Yes           |
| `(research)`    | `/research`   | Research shell    | Yes           |

## AppShell

The `AppShell` component provides:

- Desktop sidebar navigation (md+)
- Mobile hamburger drawer navigation
- Top bar with logo, environment badge, account menu
- Logout action
- Permission-based navigation filtering

## Design System

Built on Tailwind CSS + shadcn/ui with custom design tokens for:

- Candidate States (S1–S4) — never S5
- Operational Modes (OPEN, CLOSED, RESTRICTED, MAINTENANCE, UNKNOWN)
- Outcome types (Estimate, Safe Abstention, Technical Failure, NO_OPERATIONAL_RECORD)
- Freshness, staleness, and error states

## PWA Foundation

- Web manifest at `/public/manifest.webmanifest`
- SVG icons (192px and 512px) — local, no CDN
- Theme color metadata
- Responsive with mobile safe areas
- No offline mutation or service worker yet

## Error Boundaries

- `src/app/error.tsx` — route-level error boundary
- `src/app/global-error.tsx` — global error boundary
- `src/app/not-found.tsx` — 404 page
- No stack traces shown in production
