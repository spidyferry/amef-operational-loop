import { describe, expect, it } from "vitest";
import {
  canonicalJson,
  scopePrecedence,
  validateCandidateStateBoundaries,
  validateConfiguration,
} from "@/modules/configuration/domain";
const valid = [
  {
    state: "S1",
    lower: 0,
    lowerInclusive: true,
    upper: 0.3,
    upperInclusive: true,
  },
  {
    state: "S2",
    lower: 0.3,
    lowerInclusive: false,
    upper: 0.85,
    upperInclusive: true,
  },
  {
    state: "S3",
    lower: 0.85,
    lowerInclusive: false,
    upper: 1,
    upperInclusive: false,
  },
  {
    state: "S4",
    lower: 1,
    lowerInclusive: true,
    upper: null,
    upperInclusive: false,
  },
];
describe("configuration validation", () => {
  it("accepts exact S1-S4 boundaries", () =>
    expect(validateCandidateStateBoundaries(valid).valid).toBe(true));
  it("rejects gaps or changed inclusivity", () =>
    expect(
      validateCandidateStateBoundaries(
        valid.map((x, i) => (i === 1 ? { ...x, lower: 0.31 } : x)),
      ).valid,
    ).toBe(false));
  it("rejects S5", () =>
    expect(
      validateCandidateStateBoundaries([
        ...valid.slice(0, 3),
        {
          state: "S5",
          lower: 1,
          lowerInclusive: true,
          upper: null,
          upperInclusive: false,
        },
      ]).valid,
    ).toBe(false));
  it("enforces deterministic precedence", () =>
    expect(scopePrecedence.ZONE).toBeGreaterThan(scopePrecedence.FACILITY));
  it("uses canonical deterministic JSON", () =>
    expect(canonicalJson({ b: 1, a: { d: 2, c: 3 } })).toBe(
      canonicalJson({ a: { c: 3, d: 2 }, b: 1 }),
    ));
  it("rejects reward-for-agreement", () =>
    expect(
      validateConfiguration("REWARD_POLICY", { rewardForAgreement: true })
        .valid,
    ).toBe(false));
});
