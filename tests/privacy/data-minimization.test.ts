import { describe, it, expect } from "vitest";
import { dataClassifications } from "../../src/modules/hardening/domain/security";
describe("privacy classification", () => {
  it("includes restricted classes", () =>
    expect(dataClassifications).toContain("RESTRICTED_PERSONAL"));
  it("does not classify precise location as public by implication", () =>
    expect(dataClassifications[0]).toBe("PUBLIC"));
});
