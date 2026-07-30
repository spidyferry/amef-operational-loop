import type { TransactionClient } from "./transaction";

export type IdempotencyStatus = "pending" | "completed" | "failed";

export interface IdempotencyRecordData {
  id: string;
  scope: string;
  key: string;
  payloadHash: string;
  status: IdempotencyStatus;
  responseRef: string | null;
  result: unknown;
  error: unknown;
  createdAt: string;
  completedAt: string | null;
}

export interface IdempotencyRepository {
  findByKey(
    key: string,
    tx?: TransactionClient,
  ): Promise<IdempotencyRecordData | null>;

  create(
    tx: TransactionClient,
    params: { key: string; payloadHash: string; scope?: string },
  ): Promise<IdempotencyRecordData>;

  complete(
    tx: TransactionClient,
    params: {
      key: string;
      responseRef?: string;
      result?: unknown;
      scope?: string;
    },
  ): Promise<void>;

  fail(
    tx: TransactionClient,
    params: { key: string; error: unknown; scope?: string },
  ): Promise<void>;
}

export type IdempotencyOutcome =
  | { type: "new"; record: IdempotencyRecordData }
  | { type: "replay"; record: IdempotencyRecordData }
  | { type: "conflict"; existingKey: string; existingHash: string };
