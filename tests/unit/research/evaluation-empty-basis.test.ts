import { describe, expect, it } from "vitest";

import { evidenceIdFilter } from "../../../src/modules/evaluation/application/evaluation-service";

describe("Evaluation Evidence selection", () => {
  it("preserves an explicit empty Evidence basis", () => {
    expect(evidenceIdFilter([])).toEqual({ id: { in: [] } });
  });

  it("allows an unfiltered query only when no Evidence selector was supplied", () => {
    expect(evidenceIdFilter(undefined)).toEqual({});
  });
});
