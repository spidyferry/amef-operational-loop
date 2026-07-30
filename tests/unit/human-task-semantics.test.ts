import { describe, it, expect } from "vitest";
import { physicalResponseSchema } from "@/modules/human-tasks";
describe("human task semantics", () => {
  it("accepts S1-S4", () =>
    expect(
      physicalResponseSchema.parse({
        candidateState: "S4",
        representedTime: new Date().toISOString(),
        coverage: 1,
      }).candidateState,
    ).toBe("S4"));
  it("rejects S5", () =>
    expect(() =>
      physicalResponseSchema.parse({
        candidateState: "S5",
        representedTime: new Date().toISOString(),
        coverage: 1,
      }),
    ).toThrow());
  it("rejects negative counts", () =>
    expect(() =>
      physicalResponseSchema.parse({
        occupiedCount: -1,
        representedTime: new Date().toISOString(),
        coverage: 1,
      }),
    ).toThrow());
});
