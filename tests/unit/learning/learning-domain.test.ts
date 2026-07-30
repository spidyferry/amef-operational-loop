import { describe, it, expect } from "vitest";
import { stateDistance, questionSchema } from "@/modules/learning/domain";
describe("Learning invariants", () => {
  it("keeps S1 versus S4 distance explicit", () =>
    expect(stateDistance("S1", "S4")).toBe(3));
  it("requires an explicit Learning Question", () =>
    expect(() => questionSchema.parse({})).toThrow());
  it("does not define Ground Truth output", () =>
    expect(JSON.stringify(questionSchema._def)).not.toContain("GROUND_TRUTH"));
});
