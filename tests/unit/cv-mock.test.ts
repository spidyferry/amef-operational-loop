import { describe, it, expect } from "vitest";
import { deterministicMock, stateForRatio } from "@/modules/cv/domain/mock";
describe("Prompt 20 deterministic CV", () => {
  it("maps exact boundaries without S5", () => {
    expect(stateForRatio(0.3)).toBe("S1");
    expect(stateForRatio(0.300001)).toBe("S2");
    expect(stateForRatio(0.85)).toBe("S2");
    expect(stateForRatio(0.850001)).toBe("S3");
    expect(stateForRatio(1)).toBe("S4");
    expect(stateForRatio(1.15)).toBe("S4");
  });
  it("is deterministic and preserves confidence", () => {
    expect(
      deterministicMock({ occupied: 7, capacity: 10, confidence: 0.88 }),
    ).toEqual(
      deterministicMock({ occupied: 7, capacity: 10, confidence: 0.88 }),
    );
    expect(
      deterministicMock({ occupied: 7, capacity: 10, confidence: 0.88 })
        .modelConfidence,
    ).toBe(0.88);
  });
});
