import { describe, it, expect } from "vitest";
import {
  modelCandidateState,
  prohibitedOfficialOutputFields,
  isOperationallyApproved,
} from "@/modules/models/domain/model-contract";
import { outputContractSchema } from "@/modules/models/application";
describe("model guardrails", () => {
  it("accepts S1-S4 and rejects S5", () => {
    for (const s of ["S1", "S2", "S3", "S4"])
      expect(modelCandidateState.safeParse(s).success).toBe(true);
    expect(modelCandidateState.safeParse("S5").success).toBe(false);
  });
  it("contract preserves Producer Confidence and has no official outcome", () => {
    const x = outputContractSchema.parse({
      artifactId: "00000000-0000-0000-0000-000000000001",
      cameraId: "00000000-0000-0000-0000-000000000002",
      modelVersionId: "00000000-0000-0000-0000-000000000003",
      inferenceTime: new Date().toISOString(),
      representedTime: new Date(0).toISOString(),
      vehicleCounts: { car: 1 },
      occupiedEquivalent: 1,
      candidateState: "S2",
      producerConfidence: 0.8,
      schemaVersion: "v1",
    });
    expect(x.producerConfidence).toBe(0.8);
    expect(prohibitedOfficialOutputFields).toContain("estimate");
  });
  it("operational approval is explicit", () => {
    expect(isOperationallyApproved("APPROVED_FOR_OPERATIONAL_USE")).toBe(true);
    expect(isOperationallyApproved("APPROVED_FOR_SHADOW")).toBe(false);
  });
});
