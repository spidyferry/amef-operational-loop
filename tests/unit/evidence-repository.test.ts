import { describe, expect, it } from "vitest";
import {
  FORBIDDEN_PERMANENT_EVIDENCE_FIELDS,
  EVIDENCE_LIFECYCLES,
} from "@/modules/evidence";
describe("Evidence repository invariants", () => {
  it("supports controlled lifecycle values", () =>
    expect(EVIDENCE_LIFECYCLES).toEqual([
      "ESTABLISHED",
      "SUPERSEDED",
      "ARCHIVED",
      "REDACTED",
      "DELETED_UNDER_POLICY",
    ]));
  it("forbids permanent weighting and truth fields", () =>
    expect(FORBIDDEN_PERMANENT_EVIDENCE_FIELDS).toEqual(
      expect.arrayContaining([
        "contextualReliability",
        "potentialInfluence",
        "effectiveContribution",
        "truth",
        "finalWeight",
      ]),
    ));
});
