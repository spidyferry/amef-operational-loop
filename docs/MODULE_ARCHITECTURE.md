# Module Architecture — ParkEase AMEF Reference Implementation

## Overview

ParkEase is a **modular monolith** — a single deployable Next.js application with strict module boundaries. Each domain module encapsulates its own logic and exposes a public interface via `index.ts`.

## Layered Architecture

Each module follows four layers:

```
┌─────────────────────────────────────────────┐
│                  API Layer                    │
│  (route handlers, request/response mapping)   │
├─────────────────────────────────────────────┤
│              Application Layer                │
│  (application services, command handlers)     │
├─────────────────────────────────────────────┤
│               Domain Layer                     │
│  (entities, domain logic, repository ports)   │
├─────────────────────────────────────────────┤
│            Infrastructure Layer                │
│  (Prisma repositories, MinIO, external)       │
└─────────────────────────────────────────────┘
```

### Layer Rules

| Layer          | May Import                                          | May NOT Import                          |
| -------------- | --------------------------------------------------- | --------------------------------------- |
| Domain         | `@/shared/*`                                        | Prisma, Next.js, infrastructure, server |
| Application    | `@/shared/*`, own domain, other modules' public API | Prisma directly, Next.js                |
| Infrastructure | `@/shared/*`, own domain, Prisma, MinIO             | Next.js, other modules' internals       |
| API            | `@/shared/*`, application services                  | Prisma directly                         |

## Module List

See `src/modules/registry.ts` for the machine-readable registry.

### Foundational AMEF Representation Modules

| Module       | Representation |
| ------------ | -------------- |
| observations | Observation    |
| evidence     | Evidence       |
| outcomes     | Estimate       |
| knowledge    | Knowledge      |

### AMEF Process Modules

| Module        | Process       |
| ------------- | ------------- |
| qualification | Qualification |
| evaluation    | Evaluation    |
| reasoning     | Reasoning     |
| learning      | Learning      |

### Supporting Modules

identity, tenancy, facilities, zones, configuration, artifacts, producers, publication, human-tasks, validation, quarantine, rewards, datasets, models, traceability, audit, conformance, outbox

## Dependency Flow

```mermaid
graph TD
  observations --> producers
  observations --> zones
  qualification --> observations
  evidence --> qualification
  evaluation --> evidence
  reasoning --> evaluation
  reasoning --> configuration
  reasoning --> knowledge
  outcomes --> reasoning
  publication --> outcomes
  learning --> evidence
  learning --> outcomes
  learning --> knowledge
  knowledge --> learning
  zones --> facilities
  facilities --> tenancy
  traceability --> observations
  traceability --> evidence
  traceability --> evaluation
  traceability --> reasoning
  traceability --> outcomes
```

## Public Interface

Each module exports its public API through `index.ts`. Other modules must only import from `@/modules/<name>`, never from internal files.

```typescript
// Correct
import { qualify } from "@/modules/qualification";

// Wrong — accessing internals
import { someInternalFn } from "@/modules/qualification/domain/qualifier";
```
