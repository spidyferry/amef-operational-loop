import type { PrismaClient } from "@prisma/client";

export type TransactionClient = Omit<
  PrismaClient,
  "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends"
>;

export interface TransactionManager {
  run<T>(
    fn: (tx: TransactionClient) => Promise<T>,
    options?: { timeoutMs?: number },
  ): Promise<T>;
}

export class PrismaTransactionManager implements TransactionManager {
  constructor(private readonly prisma: PrismaClient) {}

  async run<T>(
    fn: (tx: TransactionClient) => Promise<T>,
    options?: { timeoutMs?: number },
  ): Promise<T> {
    return this.prisma.$transaction(fn, {
      timeout: options?.timeoutMs,
    });
  }
}

export function createTransactionManager(
  prisma: PrismaClient,
): TransactionManager {
  return new PrismaTransactionManager(prisma);
}
