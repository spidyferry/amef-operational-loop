import type { TransactionClient } from "./transaction";

export type OutboxEventStatus =
  "pending" | "published" | "failed" | "dead_letter";

export interface OutboxEventInput {
  eventType: string;
  eventVersion?: number;
  subject: string;
  payload: unknown;
  headers?: Record<string, string>;
  occurredAt?: Date;
}

export interface OutboxEventRecord {
  id: string;
  eventType: string;
  eventVersion: number;
  subject: string;
  payload: unknown;
  headers: Record<string, string> | null;
  status: OutboxEventStatus;
  retryCount: number;
  maxRetries: number;
  nextAttemptAt: string | null;
  publishedAt: string | null;
  failedAt: string | null;
  deadLetterAt: string | null;
  lastError: string | null;
  occurredAt: string;
  recordedAt: string;
  createdAt: string;
}

export interface OutboxRepository {
  create(
    tx: TransactionClient,
    input: OutboxEventInput,
  ): Promise<OutboxEventRecord>;

  readPending(
    limit: number,
    now: Date,
    tx?: TransactionClient,
  ): Promise<OutboxEventRecord[]>;

  markPublished(id: string, tx?: TransactionClient): Promise<void>;

  markFailed(id: string, error: string, tx?: TransactionClient): Promise<void>;

  incrementRetry(
    id: string,
    nextAttemptAt: Date,
    tx?: TransactionClient,
  ): Promise<void>;
}
