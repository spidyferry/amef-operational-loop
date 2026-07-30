# Transaction Boundaries — ParkEase AMEF Reference Implementation

## Overview

Every state-changing operation in ParkEase runs within an explicit transaction boundary. The transaction abstraction is based on Prisma's `$transaction` API and exposed through a `TransactionManager` interface.

## Transaction Manager

```typescript
interface TransactionManager {
  run<T>(
    fn: (tx: TransactionClient) => Promise<T>,
    options?: { timeoutMs?: number },
  ): Promise<T>;
}
```

The `TransactionClient` is a Prisma client subset that supports all model operations but excludes connection management and nested transactions.

## Key Transaction Boundaries

### 1. Qualification Record + Evidence (Atomic)

When Qualification succeeds, the Qualification Record and the resulting Evidence must be created in the same transaction. This ensures that no Evidence can exist without a corresponding successful Qualification.

```mermaid
sequenceDiagram
  participant App as Application Service
  participant TX as Transaction
  participant DB as Database
  App->>TX: run()
  TX->>DB: INSERT QualificationRecord (status=success)
  TX->>DB: INSERT Evidence
  TX->>DB: INSERT OutboxEvent
  TX-->>App: commit
```

### 2. Sufficiency Result + Official Outcome (Atomic)

When a Reasoning Episode completes, the Sufficiency Result and the official outcome (Estimate or Safe Abstention) must be created in the same transaction.

### 3. Authoritative Record + Outbox Event (Atomic)

Any operation that changes authoritative state and must notify external consumers writes both the domain record and the outbox event in the same transaction. This guarantees no event is lost if the system crashes between commit and dispatch.

## Rules

1. **No implicit auto-commit** for multi-step operations.
2. **Repository methods accept a `TransactionClient`** parameter so they can participate in an ambient transaction.
3. **Outbox events are written within the same transaction** as the domain change — never after commit.
4. **Idempotency records are created within the same transaction** as the operation they guard.
5. **Transactions fail fast** — if any step fails, the entire transaction rolls back.

## Technical Failure Handling

A technical failure (database error, constraint violation) rolls back the transaction. The technical failure is **never** converted to a semantic outcome like "Not Qualified", "Safe Abstention", or "No Update". Technical failures surface as `TechnicalError` and return HTTP 500.

## Future: Transactional Outbox Worker

The outbox worker (to be added in a later prompt) will:

1. Poll `outbox_event` for `pending` events.
2. Dispatch to external consumers.
3. Mark as `published` or increment retry / move to dead-letter.

The worker operates **outside** the original transaction — it only reads committed outbox rows.
