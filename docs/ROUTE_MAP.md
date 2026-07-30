# Route Map — ParkEase AMEF Reference Implementation

## Public Routes

| Route                                     | Description                                       |
| ----------------------------------------- | ------------------------------------------------- |
| `/`                                       | Home page with health status and facility list    |
| `/facilities`                             | List all parking facilities                       |
| `/facilities/{facilityId}`                | Facility detail with zone list                    |
| `/facilities/{facilityId}/zones`          | Zone list for a facility                          |
| `/facilities/{facilityId}/zones/{zoneId}` | Zone detail with operational mode and AMEF status |

## Contributor Routes

| Route                 | Permission           | Description                        |
| --------------------- | -------------------- | ---------------------------------- |
| `/contribute`         | authenticated        | Contributor dashboard              |
| `/contribute/history` | observation.read.own | Contribution history (empty state) |
| `/contribute/rewards` | reward.read.own      | Reward balance (empty state)       |
| `/contribute/profile` | authenticated        | User profile                       |

## Officer Routes

| Route                 | Permission               | Description                       |
| --------------------- | ------------------------ | --------------------------------- |
| `/officer`            | authenticated            | Officer dashboard                 |
| `/officer/tasks`      | human_task.read.assigned | Assigned tasks (empty state)      |
| `/officer/quarantine` | quarantine.read          | Quarantine cases (empty state)    |
| `/officer/history`    | observation.read.own     | Observation history (empty state) |

## Administrator Routes

| Route                  | Permission         | Description                |
| ---------------------- | ------------------ | -------------------------- |
| `/admin`               | facility.read      | Admin dashboard with stats |
| `/admin/users`         | facility.manage    | User management            |
| `/admin/facilities`    | facility.read      | Facility management        |
| `/admin/zones`         | zone.read          | Zone management            |
| `/admin/producers`     | producer.read      | Producer management        |
| `/admin/configuration` | configuration.read | Configuration management   |
| `/admin/system`        | facility.read      | System health and metadata |

## Research Routes

| Route                   | Permission         | Description                        |
| ----------------------- | ------------------ | ---------------------------------- |
| `/research`             | authenticated      | Research dashboard                 |
| `/research/episodes`    | trace.read         | Reasoning episodes (empty state)   |
| `/research/trace`       | trace.read         | Traceability records (empty state) |
| `/research/knowledge`   | knowledge.read     | Knowledge versions (empty state)   |
| `/research/datasets`    | dataset.read       | Dataset versions (empty state)     |
| `/research/conformance` | conformance.manage | Conformance runs (empty state)     |

## API Routes

### Public

| Route                                    | Method | Description                       |
| ---------------------------------------- | ------ | --------------------------------- |
| `/api/public/facilities`                 | GET    | List facilities                   |
| `/api/public/facilities/{id}`            | GET    | Facility detail with zones        |
| `/api/public/facilities/{id}/zones`      | GET    | Zone list                         |
| `/api/public/facilities/{id}/zones/{id}` | GET    | Zone detail with operational mode |

### Auth

| Route               | Method | Description     |
| ------------------- | ------ | --------------- |
| `/api/auth/login`   | POST   | Login           |
| `/api/auth/logout`  | POST   | Logout          |
| `/api/auth/session` | GET    | Current session |

### Admin (require permissions)

| Route                              | Method         | Permission         |
| ---------------------------------- | -------------- | ------------------ |
| `/api/admin/tenants`               | GET            | facility.read      |
| `/api/admin/facilities`            | GET            | facility.read      |
| `/api/admin/facilities/{id}`       | GET            | facility.read      |
| `/api/admin/facilities/{id}/zones` | GET            | zone.read          |
| `/api/admin/zones/{id}`            | GET            | zone.read          |
| `/api/admin/configuration`         | GET            | configuration.read |
| `/api/admin/producers`             | GET            | producer.read      |
| `/api/admin/users`                 | GET/POST/PATCH | facility.manage    |

### Health

| Route               | Method |
| ------------------- | ------ |
| `/api/health/live`  | GET    |
| `/api/health/ready` | GET    |

## Prompt 06 additions

- `/admin/facilities/[facilityId]`
- `/admin/zones/[zoneId]`
- `/admin/zones/[zoneId]/versions`
- `/admin/zones/[zoneId]/capacity`
- `/admin/zones/[zoneId]/operational-mode`
- Administrative create/update/lifecycle APIs under `/api/admin/facilities`, `/api/admin/zones`, `/api/admin/zone-versions`, and `/api/admin/capacity-versions`.

## Prompt 07 Configuration Management

- `GET|POST /api/admin/configuration/items`
- `GET /api/admin/configuration/items/{itemId}`
- `POST /api/admin/configuration/items/{itemId}/versions`
- `GET /api/admin/configuration/versions/{versionId}`
- `POST /api/admin/configuration/versions/{versionId}/validate`
- `POST /api/admin/configuration/versions/{versionId}/submit`
- `POST /api/admin/configuration/versions/{versionId}/approve`
- `POST /api/admin/configuration/versions/{versionId}/reject`
- `POST /api/admin/configuration/versions/{versionId}/schedule`
- `POST /api/admin/configuration/versions/{versionId}/activate`
- `POST /api/admin/configuration/versions/{versionId}/rollback`
- `POST /api/admin/configuration/resolve`
- `GET /api/admin/configuration/bundles/{bundleId}`

## Prompt 09 Qualification

- `POST /api/qualification-episodes`
- `GET /api/qualification-episodes/{episodeId}`
- `GET /api/qualification-records`
- `GET /api/qualification-records/{recordId}`
- `POST /api/observations/{observationId}/qualify`
- `/research/qualification`
- `/research/qualification/{episodeId}`

## Prompt 11

- `/research/evaluation`
- `/research/evaluation/{resultId}`
- `/api/evaluation-contexts` and execution/detail routes
- `/api/evaluation-results` and detail routes
- `/api/evidence/{evidenceId}/evaluations`

## Prompt 12 — Relation Analysis

- `POST /api/evaluation-contexts/{contextId}/analyse-relations`
- `GET /api/evaluation-contexts/{contextId}/relations`
- `GET /api/conflict-relations`
- `GET /api/conflict-relations/{relationId}`
- `GET /api/dependency-relations`
- `GET /api/dependency-relations/{relationId}`
- `/research/relations`
- `/research/relations/{contextId}`

## Prompt 13 — Reasoning

- `POST /api/reasoning-episodes`
- `POST /api/reasoning-episodes/{episodeId}/assemble`
- `POST /api/reasoning-episodes/{episodeId}/freeze`
- `POST /api/reasoning-episodes/{episodeId}/calculate`
- `GET /api/reasoning-episodes/{episodeId}`
- `GET /api/reasoning-episodes/{episodeId}/basis`
- `GET /api/reasoning-episodes/{episodeId}/memberships`
- `GET /api/reasoning-episodes/{episodeId}/dependency-groups`
- `GET /api/reasoning-episodes/{episodeId}/contributions`
- `GET /api/reasoning-episodes/{episodeId}/support`
- `/research/reasoning`
- `/research/reasoning/{episodeId}`

## Prompt 14 — Sufficiency

- `POST /api/reasoning-episodes/{episodeId}/assess-sufficiency`
- `GET /api/reasoning-episodes/{episodeId}/sufficiency`

## Prompt 15

- `POST /api/reasoning-episodes/{episodeId}/complete`
- `GET /api/reasoning-episodes/{episodeId}/outcome`
- `GET /api/estimates`, `GET /api/estimates/{estimateId}`
- `GET /api/safe-abstentions`, `GET /api/safe-abstentions/{safeAbstentionId}`
- `/research/outcomes`, `/research/outcomes/{episodeId}`

## Prompt 16 Operational APIs

- `GET /api/operational/windows`
- `GET /api/operational/windows/{windowId}`
- `POST /api/operational/windows/run`
- `GET /api/operational/episodes`
- `GET /api/operational/episodes/{episodeId}`
- `POST /api/operational/episodes/{episodeId}/retry`
- `GET /api/operational/late-arrivals`
- `/research/operational`
- `/research/operational/{episodeId}`

## Prompt 17 Publication

- `GET /api/public/current-status`
- `GET /api/public/facilities/{facilityId}/current-status`
- `GET /api/public/facilities/{facilityId}/zones/{zoneId}/current-status`
- `GET /api/public/current-status/stream`
- `GET /api/admin/publication-records`
- `GET /api/admin/publication-failures`

## Prompt 22 — Validation

- `/research/validation`
- `/research/validation/{validationId}`
- `/admin/validation`
- `/officer/history/{taskId}/validation`
- `/api/validation-reference-assignments`
- `/api/validation-comparisons`
- `/api/validation-records`
- `/api/estimates/{estimateId}/validations`
- `/api/evidence/{evidenceId}/validations`

## Prompt 25 Learning

- `/research/learning`
- `/research/learning/questions`
- `/research/learning/questions/{questionId}`
- `/research/learning/candidates`
- `/research/learning/episodes`
- `/research/learning/episodes/{episodeId}`
- `/admin/learning`
- `/api/learning/questions`
- `/api/learning/candidate-experiences`
- `/api/learning/episodes`

## Prompt 28 Model Management

Research: `/research/models`, `/research/models/families`, `/research/models/versions`, `/research/models/versions/{versionId}`, `/research/models/development-runs`, `/research/models/deployments`, `/research/models/deployments/{deploymentId}`, `/research/models/comparisons`, `/research/models/drift`.

Admin: `/admin/models`, `/admin/models/approvals`, `/admin/models/deployments`, `/admin/models/rollback`.
