import { describe, expect, it } from "vitest";
import {
  conflictSeverity,
  orderedPair,
  stateOrdinal,
} from "@/modules/evaluation-relations/domain";
describe("Prompt 12 relation analysis", () => {
  it("preserves deterministic pair ordering", () =>
    expect(orderedPair("b", "a")).toEqual(["a", "b"]));
  it("detects severe S1 versus S4 conflict", () =>
    expect(conflictSeverity({ state: "S1" }, { state: "S4" })).toBe("SEVERE"));
  it("treats adjacent states as low conflict", () =>
    expect(conflictSeverity("S2", "S3")).toBe("LOW"));
  it("does not invent a dishonesty classification", () =>
    expect(stateOrdinal("DISHONEST")).toBeNull());
});
