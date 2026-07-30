export interface Clock {
  now(): Date;
  nowIso(): string;
}

export class SystemClock implements Clock {
  now(): Date {
    return new Date();
  }

  nowIso(): string {
    return new Date().toISOString();
  }
}

export class FixedClock implements Clock {
  constructor(private readonly fixed: Date) {}

  now(): Date {
    return new Date(this.fixed.getTime());
  }

  nowIso(): string {
    return this.fixed.toISOString();
  }
}

export function createClock(fixed?: Date): Clock {
  return fixed ? new FixedClock(fixed) : new SystemClock();
}
