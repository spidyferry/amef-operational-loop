import { randomUUID } from "crypto";
import { brand } from "./branded";
import type { Branded } from "./branded";

export interface IdGenerator {
  generate(): string;
}

export class UuidIdGenerator implements IdGenerator {
  generate(): string {
    return randomUUID();
  }
}

export class FixedIdGenerator implements IdGenerator {
  private queue: string[] = [];
  private fallback: string;

  constructor(fallback = "fixed-id") {
    this.fallback = fallback;
  }

  queueIds(...ids: string[]): void {
    this.queue.push(...ids);
  }

  generate(): string {
    return this.queue.shift() ?? this.fallback;
  }
}

export function createIdGenerator(): IdGenerator {
  return new UuidIdGenerator();
}

export function generateBrandedId<B extends string>(
  generator: IdGenerator,
  brandName: B,
): Branded<string, B> {
  return brand(generator.generate(), brandName);
}
