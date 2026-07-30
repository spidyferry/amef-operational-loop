import { describe, expect, it } from "vitest";
import { evaluateClaim } from "@/modules/qualification/domain";
const base = {
  claimType: "CANDIDATE_STATE",
  originalValue: "S2",
  normalizedValue: "S2",
  unit: null,
  representedTime: new Date(),
  precision: "EXACT",
  uncertainty: null,
  provenance: { source: "test" },
  hasTarget: true,
  facilityExists: true,
  zoneExists: true,
  producerAuthorized: true,
  withdrawn: false,
  correctionLineageValid: true,
  artifactCount: 0,
  purpose: "CURRENT_OPERATIONAL_ESTIMATION" as const,
};
describe("Qualification rules", () => {
  it("qualifies a valid S2 claim", () =>
    expect(evaluateClaim(base).outcome).toBe("QUALIFIED"));
  it("rejects S5", () => {
    const r = evaluateClaim({
      ...base,
      originalValue: "S5",
      normalizedValue: "S5",
    });
    expect(r.outcome).toBe("NOT_QUALIFIED");
    expect(r.reasons).toContain("S5_PROHIBITED");
  });
  it("qualifies approximate time with limitation", () => {
    const r = evaluateClaim({ ...base, precision: "MINUTE" });
    expect(r.outcome).toBe("QUALIFIED_WITH_LIMITATIONS");
    expect(r.limitations).toContain("APPROXIMATE_REPRESENTED_TIME");
  });
  it("keeps withdrawn current use distinct from retrospective", () => {
    expect(evaluateClaim({ ...base, withdrawn: true }).outcome).toBe(
      "NOT_QUALIFIED",
    );
    expect(
      evaluateClaim({
        ...base,
        withdrawn: true,
        purpose: "RETROSPECTIVE_ESTIMATION",
      }).outcome,
    ).toBe("QUALIFIED");
  });
  it("rejects unsupported count units", () =>
    expect(
      evaluateClaim({
        ...base,
        claimType: "OCCUPIED_QUANTITY",
        originalValue: 3,
        normalizedValue: 3,
        unit: "LITRE",
      }).reasons,
    ).toContain("UNSUPPORTED_UNIT"));
});
