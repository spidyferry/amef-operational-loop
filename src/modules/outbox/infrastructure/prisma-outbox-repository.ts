import type { PrismaClient } from "@prisma/client";
import type {
  OutboxRepository,
  OutboxEventInput,
  OutboxEventRecord,
} from "@/shared/outbox";
import type { TransactionClient } from "@/shared/transaction";

function toRecord(row: {
  id: string;
  eventType: string;
  eventVersion: number;
  subject: string;
  payload: unknown;
  headers: unknown;
  status: string;
  retryCount: number;
  maxRetries: number;
  nextAttemptAt: Date | null;
  publishedAt: Date | null;
  failedAt: Date | null;
  deadLetterAt: Date | null;
  lastError: string | null;
  occurredAt: Date;
  recordedAt: Date;
  createdAt: Date;
}): OutboxEventRecord {
  return {
    id: row.id,
    eventType: row.eventType,
    eventVersion: row.eventVersion,
    subject: row.subject,
    payload: row.payload,
    headers: (row.headers as Record<string, string>) ?? null,
    status: row.status as OutboxEventRecord["status"],
    retryCount: row.retryCount,
    maxRetries: row.maxRetries,
    nextAttemptAt: row.nextAttemptAt?.toISOString() ?? null,
    publishedAt: row.publishedAt?.toISOString() ?? null,
    failedAt: row.failedAt?.toISOString() ?? null,
    deadLetterAt: row.deadLetterAt?.toISOString() ?? null,
    lastError: row.lastError,
    occurredAt: row.occurredAt.toISOString(),
    recordedAt: row.recordedAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
  };
}

export class PrismaOutboxRepository implements OutboxRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(
    tx: TransactionClient,
    input: OutboxEventInput,
  ): Promise<OutboxEventRecord> {
    const row = await tx.outboxEvent.create({
      data: {
        eventType: input.eventType,
        eventVersion: input.eventVersion ?? 1,
        subject: input.subject,
        payload: input.payload as object,
        headers: (input.headers as object) ?? null,
        occurredAt: input.occurredAt ?? new Date(),
        status: "pending",
      },
    });
    return toRecord(row);
  }

  async readPending(
    limit: number,
    now: Date,
    tx?: TransactionClient,
  ): Promise<OutboxEventRecord[]> {
    const client = tx ?? this.prisma;
    const rows = await client.outboxEvent.findMany({
      where: {
        status: "pending",
        OR: [{ nextAttemptAt: null }, { nextAttemptAt: { lte: now } }],
      },
      orderBy: { createdAt: "asc" },
      take: limit,
    });
    return rows.map(toRecord);
  }

  async markPublished(id: string, tx?: TransactionClient): Promise<void> {
    const client = tx ?? this.prisma;
    await client.outboxEvent.update({
      where: { id },
      data: {
        status: "published",
        publishedAt: new Date(),
      },
    });
  }

  async markFailed(
    id: string,
    error: string,
    tx?: TransactionClient,
  ): Promise<void> {
    const client = tx ?? this.prisma;
    const existing = await client.outboxEvent.findUnique({ where: { id } });
    if (!existing) return;

    const newRetryCount = existing.retryCount + 1;
    const isDeadLetter = newRetryCount >= existing.maxRetries;

    await client.outboxEvent.update({
      where: { id },
      data: {
        status: isDeadLetter ? "dead_letter" : "failed",
        retryCount: newRetryCount,
        lastError: error,
        failedAt: isDeadLetter ? new Date() : null,
        deadLetterAt: isDeadLetter ? new Date() : null,
        nextAttemptAt: isDeadLetter
          ? null
          : new Date(Date.now() + Math.pow(2, newRetryCount) * 1000),
      },
    });
  }

  async incrementRetry(
    id: string,
    nextAttemptAt: Date,
    tx?: TransactionClient,
  ): Promise<void> {
    const client = tx ?? this.prisma;
    await client.outboxEvent.update({
      where: { id },
      data: { nextAttemptAt },
    });
  }
}
