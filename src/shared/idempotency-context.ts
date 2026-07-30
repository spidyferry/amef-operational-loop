import type { Branded } from "./branded";

export interface IdempotencyContext {
  key: string;
  payloadHash: string;
}

export function createIdempotencyContext(
  key: string,
  payloadHash: string,
): IdempotencyContext {
  return { key, payloadHash };
}

export type IdempotencyKey = Branded<string, "IdempotencyKey">;

export function toIdempotencyKey(key: string): IdempotencyKey {
  return key as IdempotencyKey;
}
