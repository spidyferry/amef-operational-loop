import { describe, it, expect, beforeEach } from "vitest";
import {
  checkRateLimit,
  recordFailedAttempt,
  clearAttempts,
  resetRateLimitStore,
} from "@/modules/identity/application/rate-limiter";

describe("Rate limiter", () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  it("allows first attempt", () => {
    const result = checkRateLimit("test@example.com");
    expect(result.allowed).toBe(true);
  });

  it("locks after 5 failed attempts", () => {
    for (let i = 0; i < 5; i++) {
      recordFailedAttempt("test@example.com");
    }
    const result = checkRateLimit("test@example.com");
    expect(result.allowed).toBe(false);
    expect(result.retryAfterMs).toBeGreaterThan(0);
  });

  it("clears attempts on success", () => {
    recordFailedAttempt("test@example.com");
    recordFailedAttempt("test@example.com");
    clearAttempts("test@example.com");
    const result = checkRateLimit("test@example.com");
    expect(result.allowed).toBe(true);
  });

  it("tracks different identifiers independently", () => {
    for (let i = 0; i < 5; i++) {
      recordFailedAttempt("user1@example.com");
    }
    const user1Result = checkRateLimit("user1@example.com");
    const user2Result = checkRateLimit("user2@example.com");
    expect(user1Result.allowed).toBe(false);
    expect(user2Result.allowed).toBe(true);
  });
});
