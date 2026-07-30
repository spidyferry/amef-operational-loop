import { describe, it, expect } from "vitest";
import {
  stateForRatio,
  oneHot,
  metrics,
  capGroup,
  aggregate,
} from "@/modules/reasoning/domain";
describe("Reasoning mathematics", () => {
  it("preserves exact boundaries and no S5", () => {
    expect(stateForRatio(0.3)).toBe("S1");
    expect(stateForRatio(0.85)).toBe("S2");
    expect(stateForRatio(1)).toBe("S4");
    expect(stateForRatio(1.2)).toBe("S4");
  });
  it("caps dependent group", () => {
    const x = capGroup([0.8, 0.7]);
    expect(x.cap).toBe(0.8);
    expect(x.allocations.reduce((a, b) => a + b, 0)).toBeCloseTo(0.8);
  });
  it("zero support remains undefined", () => {
    expect(metrics({ S1: 0, S2: 0, S3: 0, S4: 0 }).normalized).toBeUndefined();
  });
  it("one hot entropy is zero", () => {
    expect(metrics(oneHot("S2")).entropy).toBeCloseTo(0);
  });
  it("uniform entropy is one and tie explicit", () => {
    const x = metrics({ S1: 0.25, S2: 0.25, S3: 0.25, S4: 0.25 });
    expect(x.entropy).toBeCloseTo(1);
    expect(x.tie).toBe(true);
    expect(x.topState).toBeUndefined();
  });
  it("strong agreement aggregates", () => {
    expect(
      aggregate([
        { contribution: 0.8, vector: oneHot("S2") },
        { contribution: 0.7, vector: oneHot("S2") },
      ]).S2,
    ).toBeCloseTo(1.5);
  });
});
