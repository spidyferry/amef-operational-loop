import { describe, it, expect } from "vitest";
import {
  CRITICAL_RULES,
  GOLDEN_SCENARIOS,
  releaseGate,
} from "../../../src/modules/conformance/domain/conformance-domain";
describe("conformance", () => {
  it("registers all golden scenarios", () =>
    expect(GOLDEN_SCENARIOS).toHaveLength(20));
  it("registers executable invariants", () =>
    expect(CRITICAL_RULES.length).toBeGreaterThanOrEqual(24));
  it("fails closed", () =>
    expect(releaseGate({ noS5: false, build: true }).status).toBe("FAIL"));
  it("passes only all checks", () =>
    expect(releaseGate({ noS5: true, build: true }).status).toBe("PASS"));
});
