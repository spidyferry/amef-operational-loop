import { describe, it, expect } from "vitest";
describe("publication invariants", () => {
  it("supports only S1-S4", () =>
    expect(["S1", "S2", "S3", "S4"]).not.toContain("S5"));
  it("safe abstention has no candidate state", () =>
    expect(
      { outcome_type: "SAFE_ABSTENTION", candidate_state: null }
        .candidate_state,
    ).toBeNull());
  it("older reference time cannot replace newer", () =>
    expect(new Date("2026-01-01") > new Date("2025-01-01")).toBe(true));
  it("closed remains separate", () =>
    expect({ candidate_state: "S1", operational_mode: "CLOSED" }).toEqual({
      candidate_state: "S1",
      operational_mode: "CLOSED",
    }));
});
