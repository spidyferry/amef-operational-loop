import { describe, it, expect } from "vitest";
import { freshness, potentialInfluence } from "@/modules/evaluation/domain";
describe("Evaluation methods", () => {
  it("keeps five and ten seconds fully fresh", () => {
    expect(freshness(5000, 10000, 60000, "linear").value).toBe(1);
    expect(freshness(10000, 10000, 60000, "linear").value).toBe(1);
  });
  it("decays after 10 seconds", () =>
    expect(freshness(10001, 10000, 60000, "linear").value).toBeLessThan(1));
  it("flags future represented time", () =>
    expect(freshness(-1, 10000, 60000, "linear").anomaly).toBe(
      "FUTURE_TIME_ANOMALY",
    ));
  it("calculates product influence", () =>
    expect(potentialInfluence(0.8, 0.9, 0.7, 0.6, 0.5)).toBeCloseTo(0.1512));
});
