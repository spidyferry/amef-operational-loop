import { describe, expect, it } from "vitest";
import { observationInputSchema } from "@/modules/observations/domain/schemas";
const base = {
  producerId: "11111111-1111-4111-8111-111111111111",
  producerRegistrationId: "22222222-2222-4222-8222-222222222222",
  observationMode: "CROWD_STATE_REPORT",
  schemaVersion: "1.0",
  originalRepresentation: { state: "S2" },
  representedTime: "2026-07-27T08:00:00+07:00",
  representedTimePrecision: "EXACT",
  submittedTime: "2026-07-27T08:00:10+07:00",
  purposeHints: ["CURRENT_OPERATIONAL_ESTIMATION"],
  claims: [
    {
      type: "CANDIDATE_STATE",
      originalValue: "S2",
      normalizedValue: "S2",
      provenance: {},
    },
  ],
} as const;
describe("Observation Technical Intake schema", () => {
  it("accepts an S1-S4 state Observation", () =>
    expect(observationInputSchema.parse(base).claims[0]!.normalizedValue).toBe(
      "S2",
    ));
  it("rejects S5", () =>
    expect(() =>
      observationInputSchema.parse({
        ...base,
        claims: [
          { ...base.claims[0], originalValue: "S5", normalizedValue: "S5" },
        ],
      }),
    ).toThrow(/S1-S4|S5/));
  it("keeps represented and submitted times separate", () => {
    const v = observationInputSchema.parse(base);
    expect(v.representedTime).not.toBe(v.submittedTime);
  });
  it("accepts syntactically valid future represented time for later Evaluation", () =>
    expect(
      observationInputSchema.parse({
        ...base,
        representedTime: "2099-01-01T00:00:00Z",
      }).representedTime,
    ).toContain("2099"));
  it("accepts non-negative count", () =>
    expect(
      observationInputSchema.parse({
        ...base,
        observationMode: "CROWD_COUNT_REPORT",
        claims: [
          {
            type: "OCCUPIED_QUANTITY",
            originalValue: 12,
            normalizedValue: 12,
            unit: "VEHICLE",
            provenance: {},
          },
        ],
      }).claims[0]!.type,
    ).toBe("OCCUPIED_QUANTITY"));
});
