import { describe, it, expect } from "vitest";
import { policySchema, calculatePoints } from "@/modules/rewards/domain";
describe("reward policy", () => {
  it("rejects reward-for-agreement", () => {
    expect(() =>
      policySchema.parse({
        code: "x",
        formula: {
          baseParticipation: 1,
          uncertaintyBonus: 1,
          timelinessBonus: 1,
          onSiteBonus: 1,
          taskCompletionBonus: 1,
          metadataQualityBonus: 1,
          duplicatePenalty: 1,
          abuseAdjustment: -1,
          agreementBonus: 5,
        },
      }),
    ).toThrow();
  });
  it("penalizes duplicates without changing Observation", () => {
    expect(
      calculatePoints(
        {
          baseParticipation: 10,
          uncertaintyBonus: 5,
          timelinessBonus: 3,
          onSiteBonus: 3,
          taskCompletionBonus: 5,
          metadataQualityBonus: 2,
          duplicatePenalty: 10,
          abuseAdjustment: -10,
        },
        {
          uncertainty: true,
          timely: true,
          onSite: true,
          taskCompleted: false,
          metadataQuality: true,
          duplicate: true,
          abuse: false,
        },
      ),
    ).toBe(13);
  });
});
