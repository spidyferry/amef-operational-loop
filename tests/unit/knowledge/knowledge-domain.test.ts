import { describe, it, expect } from "vitest";
import { clamp, stableHash } from "@/modules/knowledge/domain";
describe("Knowledge invariants", () => {
  it("is deterministic", () =>
    expect(stableHash({ a: 1 })).toBe(stableHash({ a: 1 })));
  it("trust stays bounded", () => {
    expect(clamp(-1)).toBe(0);
    expect(clamp(2)).toBe(1);
  });
  it("does not define Candidate State support", async () => {
    const text = await import("node:fs/promises").then((f) =>
      f.readFile(
        "src/modules/knowledge/application/knowledge-service.ts",
        "utf8",
      ),
    );
    expect(text).not.toContain("CandidateStateAggregateSupport");
    expect(text).not.toContain("EffectiveContribution.create");
  });
});
