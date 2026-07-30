import { describe, it, expect } from "vitest";
import {
  qualityClass,
  snapshotCreateSchema,
  splitForKey,
} from "@/modules/datasets/domain";
describe("Prompt 27 invariants", () => {
  it("Safe Abstention cannot carry Candidate State", () =>
    expect(() =>
      snapshotCreateSchema.parse({
        type: "SAFE_ABSTENTION_OUTCOME",
        sourceType: "SAFE_ABSTENTION",
        sourceId: "00000000-0000-0000-0000-000000000001",
        referenceTime: new Date(),
        labelOrigin: "AMEF_SAFE_ABSTENTION",
        candidateState: "S4",
      }),
    ).toThrow());
  it("Estimate label is not automatically Q1 Ground Truth", () =>
    expect(qualityClass({ origin: "AMEF_OPERATIONAL_ESTIMATE" })).not.toBe(
      "Q1_INDEPENDENT_CONTROLLED_REFERENCE",
    ));
  it("split is deterministic", () =>
    expect(splitForKey("scene-a")).toBe(splitForKey("scene-a")));
  it("external Ground Truth requires governed lineage", () =>
    expect(() =>
      snapshotCreateSchema.parse({
        type: "RESEARCH_SAMPLE",
        sourceType: "VALIDATION_RECORD",
        sourceId: "00000000-0000-0000-0000-000000000001",
        referenceTime: new Date(),
        labelOrigin: "EXTERNAL_GROUND_TRUTH_IMPORT",
      }),
    ).toThrow());
});
