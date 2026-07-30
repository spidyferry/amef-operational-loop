const MAX_ATTEMPTS = 5;
const WINDOW_MS = 60 * 1000;
const LOCK_DURATION_MS = 15 * 60 * 1000;

interface AttemptRecord {
  count: number;
  firstAttempt: number;
  lockedUntil: number;
}

const store = new Map<string, AttemptRecord>();

export function checkRateLimit(identifier: string): {
  allowed: boolean;
  retryAfterMs?: number;
} {
  const now = Date.now();
  const record = store.get(identifier);

  if (record && record.lockedUntil > now) {
    return { allowed: false, retryAfterMs: record.lockedUntil - now };
  }

  if (record && now - record.firstAttempt > WINDOW_MS) {
    store.delete(identifier);
  }

  return { allowed: true };
}

export function recordFailedAttempt(identifier: string): {
  locked: boolean;
  retryAfterMs?: number;
} {
  const now = Date.now();
  let record = store.get(identifier);

  if (!record || now - record.firstAttempt > WINDOW_MS) {
    record = { count: 0, firstAttempt: now, lockedUntil: 0 };
    store.set(identifier, record);
  }

  record.count++;

  if (record.count >= MAX_ATTEMPTS) {
    record.lockedUntil = now + LOCK_DURATION_MS;
    return { locked: true, retryAfterMs: LOCK_DURATION_MS };
  }

  return { locked: false };
}

export function clearAttempts(identifier: string): void {
  store.delete(identifier);
}

export function resetRateLimitStore(): void {
  store.clear();
}
