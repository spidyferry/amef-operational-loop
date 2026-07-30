import { describe, it, expect } from "vitest";
import {
  ok,
  err,
  isOk,
  isErr,
  mapResult,
  flatMapResult,
  unwrapOr,
} from "@/shared/result";
import { ValidationError, TechnicalError } from "@/shared/errors";

describe("Result type", () => {
  it("ok creates a success result", () => {
    const r = ok(42);
    expect(r.ok).toBe(true);
    if (isOk(r)) expect(r.value).toBe(42);
  });

  it("err creates a failure result", () => {
    const e = err(new ValidationError("TEST", "test error"));
    expect(e.ok).toBe(false);
    if (isErr(e)) expect(e.error.code).toBe("TEST");
  });

  it("isOk narrows to success", () => {
    const r = ok("hello");
    expect(isOk(r)).toBe(true);
    if (isOk(r)) expect(r.value.length).toBe(5);
  });

  it("isErr narrows to failure", () => {
    const r = err(new TechnicalError("TECH", "boom"));
    expect(isErr(r)).toBe(true);
  });

  it("mapResult transforms success value", () => {
    const r = ok(5);
    const mapped = mapResult(r, (v) => v * 2);
    expect(isOk(mapped) && mapped.value).toBe(10);
  });

  it("mapResult passes through error", () => {
    const r = err(new ValidationError("V", "bad"));
    const mapped = mapResult(r, (v) => v);
    expect(isErr(mapped)).toBe(true);
  });

  it("flatMapResult chains operations", () => {
    const r = ok(3);
    const chained = flatMapResult(r, (v) => ok(v + 1));
    expect(isOk(chained) && chained.value).toBe(4);
  });

  it("flatMapResult short-circuits on error", () => {
    const r = err(new TechnicalError("T", "fail"));
    const chained = flatMapResult(r, (v) => ok(v));
    expect(isErr(chained)).toBe(true);
  });

  it("unwrapOr returns default on error", () => {
    const r = err(new ValidationError("V", "bad"));
    expect(unwrapOr(r, "default")).toBe("default");
  });

  it("unwrapOr returns value on success", () => {
    const r = ok("value");
    expect(unwrapOr(r, "default")).toBe("value");
  });
});
