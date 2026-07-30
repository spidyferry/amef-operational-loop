# Idempotency Design — ParkEase AMEF Reference Implementation

## Overview

Idempotency prevents duplicate semantic records when the same operation is submitted multiple times. Each idempotent operation is identified by a client-supplied key and a deterministic payload hash.

## Schema

```sql
CREATE TABLE idempotency_record (
  id            TEXT PRIMARY KEY,
  key           TEXT UNIQUE,
  payload_hash  TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'pending',
  response_ref  TEXT,
  result        JSONB,
  error         JSONB,
  created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
  completed_at  TIMESTAMP
);
```

## Payload Hash

The payload hash is a SHA-256 of the canonical JSON representation of the operation payload. Canonicalization sorts object keys recursively, ensuring deterministic output regardless of key insertion order.

```typescript
function computePayloadHash(payload: unknown): string {
  const json = stableStringify(payload);
  return createHash("sha256").update(json).digest("hex");
}
```

## Operation Flow

```mermaid
sequenceDiagram
  participant Client
  participant Service as IdempotencyService
  participant DB as Database
  Client->>Service: beginOperation(key, payload)
  Service->>DB: BEGIN TRANSACTION
  Service->>DB: SELECT idempotency_record WHERE key = ?
  alt No existing record
    Service->>DB: INSERT idempotency_record (key, hash, status=pending)
    Service-->>Client: { type: "new" }
  else Same key, same hash
    Service-->>Client: { type: "replay" }
  else Same key, different hash
    Service-->>Client: { type: "conflict" }
  end
  Service->>DB: COMMIT
```

## Outcomes

| Outcome    | Meaning                                                              | Action                                                         |
| ---------- | -------------------------------------------------------------------- | -------------------------------------------------------------- |
| `new`      | No existing record — proceed with operation                          | Execute operation, then `completeOperation` or `failOperation` |
| `replay`   | Same key and same payload hash — operation already started/completed | Return stored result if completed, or indicate in-progress     |
| `conflict` | Same key but different payload hash — client bug                     | Return 409 Conflict                                            |

## Rules

1. **Same key + same payload** → idempotent replay. No duplicate semantic record is created.
2. **Same key + different payload** → conflict. The client must use a different key.
3. **No duplicate semantic records** — the idempotency record is created in the same transaction as the domain operation.
4. **Deterministic hash** — key ordering does not affect the hash.
5. **Failure handling** — if the operation fails, `failOperation` records the error and marks the record as `failed`. The client may retry with the same key.

## Service Interface

```typescript
class IdempotencyService {
  beginOperation(key, payload): Promise<IdempotencyOutcome>;
  completeOperation(key, response): Promise<void>;
  failOperation(key, error): Promise<void>;
  computeHash(payload): string;
}
```

## Integration with Application Services

Application services use `IdempotencyService` at the start of every command handler:

```typescript
async function handleCommand(command, idempotency: IdempotencyService) {
  const outcome = await idempotency.beginOperation(command.idempotencyKey, command);
  if (outcome.type === "replay") return outcome.record.result;
  if (outcome.type === "conflict") throw new ConflictError(...);
  // proceed with operation
  const result = await doWork();
  await idempotency.completeOperation(command.idempotencyKey, { result });
  return result;
}
```
