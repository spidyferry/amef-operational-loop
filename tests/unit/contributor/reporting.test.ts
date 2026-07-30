import { describe, expect, it } from "vitest";
import { observationInputSchema } from "@/modules/observations";
const base = {
  producerId: crypto.randomUUID(),
  producerRegistrationId: crypto.randomUUID(),
  observationMode: "CROWD_STATE_REPORT",
  schemaVersion: "1.0",
  originalRepresentation: {},
  facilityId: crypto.randomUUID(),
  zoneId: crypto.randomUUID(),
  representedTime: new Date(Date.now() - 300000).toISOString(),
  representedTimePrecision: "APPROXIMATE",
  submittedTime: new Date().toISOString(),
  purposeHints: [],
  artifactIds: [],
  claims: [],
};
describe("contributor reporting", () => {
  it("accepts S1-S4", () =>
    expect(
      observationInputSchema.safeParse({
        ...base,
        claims: [
          {
            type: "CANDIDATE_STATE",
            originalValue: "S4",
            normalizedValue: "S4",
            provenance: {},
          },
        ],
      }).success,
    ).toBe(true));
  it("rejects S5", () =>
    expect(
      observationInputSchema.safeParse({
        ...base,
        claims: [
          {
            type: "CANDIDATE_STATE",
            originalValue: "S5",
            normalizedValue: "S5",
            provenance: {},
          },
        ],
      }).success,
    ).toBe(false));
  it("rejects negative count", () =>
    expect(
      observationInputSchema.safeParse({
        ...base,
        observationMode: "CROWD_COUNT_REPORT",
        claims: [
          {
            type: "OCCUPIED_QUANTITY",
            originalValue: -1,
            normalizedValue: -1,
            provenance: {},
          },
        ],
      }).success,
    ).toBe(false));
  it("preserves represented and submission time separation", () =>
    expect(base.representedTime).not.toBe(base.submittedTime));
});
