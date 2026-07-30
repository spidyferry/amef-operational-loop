# Role-Based Navigation — ParkEase AMEF Reference Implementation

## Overview

Navigation items are filtered by the user's permissions. The UI only shows navigation links the user is authorized to access. However, **server-side authorization remains the primary security boundary** — UI hiding is for UX, not security.

## Navigation Configuration

Navigation is defined in `src/lib/navigation.ts`. Each nav item can specify:

- `requiredPermission` — the permission needed to see this item
- `roles` — specific roles that can see this item (optional)

## Navigation by Area

### Public

Always visible, no auth required:

- Home (`/`)
- Facilities (`/facilities`)

### Contributor

- Dashboard (`/contribute`) — always for authenticated
- History (`/contribute/history`) — requires `observation.read.own`
- Rewards (`/contribute/rewards`) — requires `reward.read.own`
- Profile (`/contribute/profile`) — always for authenticated

### Officer

- Dashboard (`/officer`) — always for authenticated
- Tasks (`/officer/tasks`) — requires `human_task.read.assigned`
- Quarantine (`/officer/quarantine`) — requires `quarantine.read`
- History (`/officer/history`) — requires `observation.read.own`

### Administrator

- Dashboard (`/admin`) — requires `facility.read`
- Users (`/admin/users`) — requires `facility.manage`
- Facilities (`/admin/facilities`) — requires `facility.read`
- Zones (`/admin/zones`) — requires `zone.read`
- Producers (`/admin/producers`) — requires `producer.read`
- Configuration (`/admin/configuration`) — requires `configuration.read`
- System (`/admin/system`) — requires `facility.read`

### Research

- Dashboard (`/research`) — always for authenticated
- Episodes (`/research/episodes`) — requires `trace.read`
- Trace (`/research/trace`) — requires `trace.read`
- Knowledge (`/research/knowledge`) — requires `knowledge.read`
- Datasets (`/research/datasets`) — requires `dataset.read`
- Conformance (`/research/conformance`) — requires `conformance.manage`

## Role-to-Area Mapping

| Role                 | Primary Area  | Notes                       |
| -------------------- | ------------- | --------------------------- |
| CONTRIBUTOR          | `/contribute` | Can also view public pages  |
| PARKING_OFFICER      | `/officer`    | Can also view public pages  |
| VALIDATOR            | `/officer`    | Tasks + validation          |
| FRAME_ANNOTATOR      | `/officer`    | Tasks + artifact annotation |
| ADMINISTRATOR        | `/admin`      | Full admin access           |
| RESEARCHER           | `/research`   | Read-only research access   |
| CONFORMANCE_ASSESSOR | `/research`   | Research + conformance      |

## Enforcement

1. **Middleware** redirects unauthenticated users from protected areas to `/login`
2. **AppShell** filters navigation items by permission (presentation only)
3. **API routes** enforce permissions server-side via `AuthorizationService.requirePermission()`
4. **Application services** are the final authority — UI checks are advisory
