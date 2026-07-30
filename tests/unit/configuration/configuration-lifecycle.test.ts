import { describe, expect, it } from "vitest";
import {
  CONFIGURATION_LIFECYCLES,
  CONFIGURATION_SCOPES,
} from "@/modules/configuration/domain";
describe("configuration constants", () => {
  it("defines exact lifecycle", () =>
    expect(CONFIGURATION_LIFECYCLES).toEqual([
      "DRAFT",
      "UNDER_REVIEW",
      "APPROVED",
      "SCHEDULED",
      "ACTIVE",
      "SUPERSEDED",
      "ROLLED_BACK",
      "RETIRED",
      "REJECTED",
    ]));
  it("supports governed scopes", () =>
    expect(CONFIGURATION_SCOPES).toContain("SOURCE_CLASS"));
});
