# Transactional Outbox Design — ParkEase AMEF Reference Implementation

## Overview

The transactional outbox ensures that domain state changes and event notifications are atomic. Events are written to the `outbox_event` table in the same database transaction as the domain change. A worker later reads and dispatches committed events.

## Schema

```sql
CREATE TABLE outbox_event (
  id              TEXT PRIMARY KEY,
  aggregate_type  TEXT NOT NULL,
  aggregate_id    TEXT NOT NULL,
  event_type      TEXT NOT NULL,
  payload         JSONB NOT NULL,
  headers         JSONB,
  status          TEXT NOT NULL DEFAULT 'pending',
  retry_count     INTEGER NOT NULL DEFAULT 0,
  max_retries     INTEGER NOT NULL DEFAULT 5,
  next_attempt_at TIMESTAMP,
  published_at    TIMESTAMP,
  failed_at       TIMESTAMP,
  last_error      TEXT,
  created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMP NOT NULL
);
```

## Event Lifecycle

```mermaid
stateDiagram-v2
  [*] --> pending: created in transaction
  pending --> published: worker dispatches successfully
  pending --> failed: dispatch error (retry < max)
  failed --> pending: retry after backoff
  failed --> dead_letter: retry count >= max_retries
  published --> [*]
  dead_letter --> [*]
```

## Statuses

| Status        | Meaning                                            |
| ------------- | -------------------------------------------------- |
| `pending`     | Event created, awaiting dispatch                   |
| `published`   | Successfully dispatched                            |
| `failed`      | Dispatch failed, will retry                        |
| `dead_letter` | Max retries exceeded, requires manual intervention |

## Retry Strategy

Exponential backoff: `next_attempt_at = now + 2^retry_count seconds`

After `max_retries` (default 5), the event moves to `dead_letter` status.

## Repository Interface

```typescript
interface OutboxRepository {
  create(tx, input): Promise<OutboxEventRecord>;
  readPending(limit, now, tx?): Promise<OutboxEventRecord[]>;
  markPublished(id, tx?): Promise<void>;
  markFailed(id, error, tx?): Promise<void>;
  incrementRetry(id, nextAttemptAt, tx?): Promise<void>;
}
```

## Atomicity Guarantee

The `create` method accepts a `TransactionClient` — it must be called within the same transaction as the domain change. This guarantees:

1. If the transaction commits, the event is visible to the worker.
2. If the transaction rolls back, the event is never sent.
3. No event is lost if the system crashes between commit and dispatch.

## Worker (Future)

A polling worker will be added in a later prompt:

1. `readPending(limit, now)` — fetch pending events due for dispatch.
2. Attempt dispatch to external consumer.
3. On success: `markPublished(id)`.
4. On failure: `markFailed(id, error)` — increments retry, sets next_attempt_at or moves to dead_letter.

No external message broker is required at this stage — PostgreSQL polling is sufficient.
