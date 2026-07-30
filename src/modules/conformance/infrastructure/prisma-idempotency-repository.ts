import type { PrismaClient } from "@prisma/client";
import type {
  IdempotencyRepository,
  IdempotencyRecordData,
} from "@/shared/idempotency";
import type { TransactionClient } from "@/shared/transaction";

function toData(row: {
  id: string;
  scope: string;
  key: string;
  payloadHash: string;
  status: string;
  responseRef: string | null;
  result: unknown;
  error: unknown;
  createdAt: Date;
  completedAt: Date | null;
}): IdempotencyRecordData {
  return {
    id: row.id,
    scope: row.scope,
    key: row.key,
    payloadHash: row.payloadHash,
    status: row.status as IdempotencyRecordData["status"],
    responseRef: row.responseRef,
    result: row.result,
    error: row.error,
    createdAt: row.createdAt.toISOString(),
    completedAt: row.completedAt?.toISOString() ?? null,
  };
}

export class PrismaIdempotencyRepository implements IdempotencyRepository {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly defaultScope: string = "default",
  ) {}

  async findByKey(
    key: string,
    tx?: TransactionClient,
  ): Promise<IdempotencyRecordData | null> {
    const client = tx ?? this.prisma;
    const row = await client.idempotencyRecord.findUnique({
      where: { scope_key: { scope: this.defaultScope, key } },
    });
    return row ? toData(row) : null;
  }

  async create(
    tx: TransactionClient,
    params: { key: string; payloadHash: string; scope?: string },
  ): Promise<IdempotencyRecordData> {
    const row = await tx.idempotencyRecord.create({
      data: {
        scope: params.scope ?? this.defaultScope,
        key: params.key,
        payloadHash: params.payloadHash,
        status: "pending",
      },
    });
    return toData(row);
  }

  async complete(
    tx: TransactionClient,
    params: {
      key: string;
      responseRef?: string;
      result?: unknown;
      scope?: string;
    },
  ): Promise<void> {
    await tx.idempotencyRecord.update({
      where: {
        scope_key: {
          scope: params.scope ?? this.defaultScope,
          key: params.key,
        },
      },
      data: {
        status: "completed",
        responseRef: params.responseRef ?? null,
        result: (params.result as object) ?? null,
        completedAt: new Date(),
      },
    });
  }

  async fail(
    tx: TransactionClient,
    params: { key: string; error: unknown; scope?: string },
  ): Promise<void> {
    await tx.idempotencyRecord.update({
      where: {
        scope_key: {
          scope: params.scope ?? this.defaultScope,
          key: params.key,
        },
      },
      data: {
        status: "failed",
        error: params.error as object,
        completedAt: new Date(),
      },
    });
  }
}
