import { describe, it, expect } from "vitest";
import { dedupKey, persistentKey } from "@/modules/quarantine/domain/methods";
import { openCaseSchema } from "@/modules/quarantine/domain/schemas";
describe("quarantine invariants", () => {
  it("deduplicates equivalent minute trigger", () => {
    const a = dedupKey({
      zoneId: "z",
      triggerType: "HIGH_ENTROPY",
      referenceTime: new Date("2026-01-01T00:00:01Z"),
    });
    const b = dedupKey({
      zoneId: "z",
      triggerType: "HIGH_ENTROPY",
      referenceTime: new Date("2026-01-01T00:00:59Z"),
    });
    expect(a).toBe(b);
  });
  it("source pair is deterministic", () =>
    expect(persistentKey("b", "a")).toBe("a:b"));
  it("case schema has no candidate state", () => {
    const v = openCaseSchema.parse({
      zoneId: "00000000-0000-0000-0000-000000000001",
      triggerType: "SAFE_ABSTENTION",
      referenceTime: new Date(),
      sourceType: "TEST",
    });
    expect(v).not.toHaveProperty("candidateState");
  });
  it("S5 is not a trigger", () =>
    expect(() =>
      openCaseSchema.parse({
        zoneId: "00000000-0000-0000-0000-000000000001",
        triggerType: "S5",
        referenceTime: new Date(),
        sourceType: "TEST",
      }),
    ).toThrow());
});
