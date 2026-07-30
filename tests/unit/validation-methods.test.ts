import { describe, it, expect } from "vitest";
import {
  stateDifference,
  validationOutcome,
} from "@/modules/validation/domain";
describe("validation methods", () => {
  it("agrees on same state", () =>
    expect(validationOutcome(stateDifference("S2", "S2"), "COMPARABLE")).toBe(
      "AGREEMENT",
    ));
  it("detects adjacent state", () =>
    expect(validationOutcome(stateDifference("S3", "S2"), "COMPARABLE")).toBe(
      "ADJACENT_STATE_DIFFERENCE",
    ));
  it("detects severe S1 versus S4", () =>
    expect(validationOutcome(stateDifference("S1", "S4"), "COMPARABLE")).toBe(
      "SEVERE_DIFFERENCE",
    ));
  it("does not compare different zones", () =>
    expect(validationOutcome(0, "NOT_COMPARABLE")).toBe("NOT_COMPARABLE"));
});
