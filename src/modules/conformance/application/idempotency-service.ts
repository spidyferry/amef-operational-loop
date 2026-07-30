import type { TransactionManager } from "@/shared/transaction";
import type {
  IdempotencyRepository,
  IdempotencyOutcome,
} from "@/shared/idempotency";
import { computePayloadHash } from "@/shared/payload-hash";

export class IdempotencyService {
  constructor(
    private readonly repo: IdempotencyRepository,
    private readonly txManager: TransactionManager,
  ) {}

  computeHash(payload: unknown): string {
    return computePayloadHash(payload);
  }

  async beginOperation(
    key: string,
    payload: unknown,
  ): Promise<IdempotencyOutcome> {
    const payloadHash = computePayloadHash(payload);

    return this.txManager.run(async (tx) => {
      const existing = await this.repo.findByKey(key, tx);

      if (!existing) {
        const record = await this.repo.create(tx, { key, payloadHash });
        return { type: "new", record } as const;
      }

      if (existing.payloadHash === payloadHash) {
        return { type: "replay", record: existing } as const;
      }

      return {
        type: "conflict",
        existingKey: existing.key,
        existingHash: existing.payloadHash,
      } as const;
    });
  }

  async completeOperation(
    key: string,
    response: { responseRef?: string; result?: unknown },
  ): Promise<void> {
    await this.txManager.run(async (tx) => {
      await this.repo.complete(tx, {
        key,
        responseRef: response.responseRef,
        result: response.result,
      });
    });
  }

  async failOperation(key: string, error: unknown): Promise<void> {
    await this.txManager.run(async (tx) => {
      await this.repo.fail(tx, { key, error });
    });
  }
}
