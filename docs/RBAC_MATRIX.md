# RBAC Matrix — ParkEase AMEF Reference Implementation

## Roles

| Role                 | Description                                 |
| -------------------- | ------------------------------------------- |
| CONTRIBUTOR          | Submits observations, sees own rewards      |
| PARKING_OFFICER      | Submits observations, handles human tasks   |
| VALIDATOR            | Performs validation, reads all observations |
| FRAME_ANNOTATOR      | Annotates artifacts, handles human tasks    |
| ADMINISTRATOR        | Full administrative access                  |
| RESEARCHER           | Read-only access to research data           |
| CONFORMANCE_ASSESSOR | Conformance assessment and audit access     |
| SYSTEM_SERVICE       | Service actor for automated processes       |

## Permission Matrix

| Permission               | CONTRIBUTOR | PARKING_OFFICER | VALIDATOR | FRAME_ANNOTATOR | ADMINISTRATOR | RESEARCHER | CONFORMANCE_ASSESSOR | SYSTEM_SERVICE |
| ------------------------ | ----------- | --------------- | --------- | --------------- | ------------- | ---------- | -------------------- | -------------- |
| facility.read            | ✓           | ✓               | ✓         | ✓               | ✓             | ✓          | ✓                    |                |
| facility.manage          |             |                 |           |                 | ✓             |            |                      |                |
| zone.read                | ✓           | ✓               | ✓         | ✓               | ✓             | ✓          | ✓                    |                |
| zone.manage              |             |                 |           |                 | ✓             |            |                      |                |
| capacity.manage          |             |                 |           |                 | ✓             |            |                      |                |
| configuration.read       |             |                 |           |                 | ✓             | ✓          | ✓                    | ✓              |
| configuration.manage     |             |                 |           |                 | ✓             |            |                      |                |
| configuration.approve    |             |                 |           |                 | ✓             |            |                      |                |
| configuration.activate   |             |                 |           |                 | ✓             |            |                      |                |
| producer.read            |             |                 |           |                 | ✓             | ✓          | ✓                    | ✓              |
| producer.manage          |             |                 |           |                 | ✓             |            |                      |                |
| artifact.read            |             |                 | ✓         | ✓               | ✓             | ✓          | ✓                    | ✓              |
| artifact.manage          |             |                 |           |                 | ✓             |            |                      |                |
| observation.create       | ✓           | ✓               |           | ✓               |               |            |                      |                |
| observation.read.own     | ✓           | ✓               |           | ✓               |               |            |                      |                |
| observation.read.all     |             |                 | ✓         |                 | ✓             | ✓          | ✓                    | ✓              |
| human_task.read.assigned |             | ✓               | ✓         | ✓               |               |            |                      |                |
| human_task.respond       |             | ✓               | ✓         | ✓               |               |            |                      |                |
| validation.perform       |             |                 | ✓         |                 |               |            |                      |                |
| quarantine.read          |             |                 |           |                 | ✓             |            | ✓                    |                |
| quarantine.manage        |             |                 |           |                 | ✓             |            |                      |                |
| reward.read.own          | ✓           | ✓               |           | ✓               |               |            |                      |                |
| reward.manage            |             |                 |           |                 | ✓             |            |                      |                |
| knowledge.read           |             |                 |           |                 | ✓             | ✓          | ✓                    |                |
| knowledge.manage         |             |                 |           |                 | ✓             |            |                      |                |
| learning.execute         |             |                 |           |                 |               |            |                      | ✓              |
| dataset.read             |             |                 |           |                 | ✓             | ✓          | ✓                    |                |
| dataset.manage           |             |                 |           |                 | ✓             |            |                      |                |
| model.manage             |             |                 |           |                 | ✓             |            |                      |                |
| trace.read               |             |                 | ✓         |                 | ✓             | ✓          | ✓                    | ✓              |
| audit.read               |             |                 |           |                 | ✓             | ✓          | ✓                    | ✓              |
| conformance.manage       |             |                 |           |                 | ✓             |            | ✓                    |                |

## Enforcement

Permissions are enforced **server-side** in route handlers and application services:

```typescript
const authz = new AuthorizationService(prisma);
authz.requirePermission(ctx, "facility.manage");
```

The UI also checks permissions for display purposes, but UI checks are **not** the security boundary — server-side enforcement is authoritative.
