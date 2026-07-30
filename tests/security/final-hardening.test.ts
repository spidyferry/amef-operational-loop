import { describe, it, expect } from "vitest";
import { redact } from "../../src/modules/hardening/application/runtime";
import {
  sanitizeObjectKey,
  safeCsvCell,
} from "../../src/modules/hardening/domain/security";
describe("final hardening", () => {
  it("redacts secrets", () =>
    expect(redact({ password: "x", token: "y", safe: "z" })).toEqual({
      password: "[REDACTED]",
      token: "[REDACTED]",
      safe: "z",
    }));
  it("rejects traversal", () =>
    expect(() => sanitizeObjectKey("../secret")).toThrow());
  it("protects CSV", () => expect(safeCsvCell("=cmd")).toBe("'=cmd"));
});
