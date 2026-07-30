import { describe, expect, it } from "vitest";
import {
  assessMultiSource,
  SufficiencyPolicy,
} from "@/modules/reasoning/domain/sufficiency";
const p: SufficiencyPolicy = {
  totalEffectiveContribution: 0.7,
  minimumInformationGroups: 2,
  topStateSupport: 0.55,
  supportMargin: 0.15,
  normalizedEntropyExclusiveUpper: 0.7,
  minimumZoneCoverage: 0.8,
  singleSource: {
    enabled: true,
    crowdOnlyEnabled: false,
    approvedSourceClasses: ["CAMERA"],
    maxAgeSeconds: 10,
    minimumContextualReliability: 0.8,
    minimumTopStateSupport: 0.8,
    maximumEntropy: 0.4,
  },
};
const base = {
  currentEvidenceCount: 2,
  totalContribution: 0.9,
  groupCount: 2,
  topStateSupport: 0.8,
  margin: 0.4,
  entropy: 0.2,
  zoneCoverage: 1,
  severeConflict: false,
  capacityMissing: false,
  basisComplete: true,
};
describe("evidential sufficiency", () => {
  it("accepts strong agreement", () =>
    expect(assessMultiSource(base, p).passed).toBe(true));
  it("rejects entropy exactly at exclusive threshold", () =>
    expect(assessMultiSource({ ...base, entropy: 0.7 }, p).reasons).toContain(
      "HIGH_NORMALIZED_ENTROPY",
    ));
  it("keeps zero support semantic insufficiency", () => {
    const x = assessMultiSource({ ...base, totalContribution: 0 }, p);
    expect(x.passed).toBe(false);
    expect(x.hardFail).toBe(true);
  });
  it("rejects partial coverage", () =>
    expect(
      assessMultiSource({ ...base, zoneCoverage: 0.5 }, p).reasons,
    ).toContain("INADEQUATE_ZONE_COVERAGE"));
  it("rejects absent evidence", () =>
    expect(
      assessMultiSource({ ...base, currentEvidenceCount: 0 }, p).reasons,
    ).toContain("NO_CURRENT_EVIDENCE"));
});
