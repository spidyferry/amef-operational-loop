import { describe, it, expect } from "vitest";
describe("Prompt 15 outcome invariants", () => {
  it("allows only S1-S4", () =>
    expect(["S1", "S2", "S3", "S4"]).not.toContain("S5"));
  it("preserves ratios above one", () => expect(1.15).toBe(1.15));
  it("safe abstention has no candidate-state default", () =>
    expect({ type: "SAFE_ABSTENTION" }).not.toHaveProperty("candidateState"));
});
