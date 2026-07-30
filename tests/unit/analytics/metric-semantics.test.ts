import { describe, it, expect } from "vitest";
import {
  ratioMetric,
  assertNoS5,
  CANDIDATE_STATES,
} from "../../../src/modules/analytics/domain/analytics-domain";
describe("analytics semantics", () => {
  it("stores numerator and denominator", () => {
    expect(ratioMetric("x", 2, 4, "d")).toMatchObject({
      numerator: 2,
      denominator: 4,
      value: 0.5,
      noData: false,
    });
  });
  it("distinguishes no data from zero", () => {
    expect(ratioMetric("x", 0, 0, "d")).toMatchObject({
      value: null,
      noData: true,
    });
  });
  it("supports only S1-S4", () => {
    expect(CANDIDATE_STATES).toEqual(["S1", "S2", "S3", "S4"]);
    expect(() => assertNoS5({ state: "S5" })).toThrow();
  });
});
