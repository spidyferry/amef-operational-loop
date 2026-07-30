import { describe, it, expect } from "vitest";
import { computePayloadHash } from "@/shared/payload-hash";

describe("Payload hash determinism", () => {
  it("produces identical hashes for same data with different key order", () => {
    const a = { name: "test", count: 3, active: true };
    const b = { count: 3, active: true, name: "test" };
    expect(computePayloadHash(a)).toBe(computePayloadHash(b));
  });

  it("produces different hashes for different data", () => {
    const a = { name: "test", count: 3 };
    const b = { name: "test", count: 4 };
    expect(computePayloadHash(a)).not.toBe(computePayloadHash(b));
  });

  it("handles nested objects with key order independence", () => {
    const a = { outer: { inner: { x: 1, y: 2 } }, z: 3 };
    const b = { z: 3, outer: { inner: { y: 2, x: 1 } } };
    expect(computePayloadHash(a)).toBe(computePayloadHash(b));
  });

  it("handles arrays (order matters)", () => {
    const a = { items: [1, 2, 3] };
    const b = { items: [3, 2, 1] };
    expect(computePayloadHash(a)).not.toBe(computePayloadHash(b));
  });

  it("handles null and undefined differently", () => {
    expect(computePayloadHash(null)).not.toBe(computePayloadHash(undefined));
  });

  it("produces a 64-character hex string", () => {
    const hash = computePayloadHash({ test: true });
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("handles primitives", () => {
    expect(computePayloadHash("hello")).not.toBe(computePayloadHash("world"));
    expect(computePayloadHash(42)).not.toBe(computePayloadHash(43));
  });
});
