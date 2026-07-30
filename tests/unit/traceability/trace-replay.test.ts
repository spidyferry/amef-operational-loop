import { describe, it, expect } from "vitest";
import {
  canonicalize,
  integrityHash,
  compareReplayValues,
  assertAnalyticalNonOperational,
  NON_OPERATIONAL_ANALYTICAL_RESULT,
} from "../../../src/modules/traceability/domain/trace-domain";
describe("Prompt 29 trace and replay invariants", () => {
  it("canonical serialization is deterministic", () =>
    expect(canonicalize({ b: 2, a: 1 })).toBe(canonicalize({ a: 1, b: 2 })));
  it("audit hash changes when material payload changes", () =>
    expect(integrityHash({ a: 1 })).not.toBe(integrityHash({ a: 2 })));
  it("exact comparison respects declared tolerance", () =>
    expect(
      compareReplayValues({ entropy: 0.7 }, { entropy: 0.700000001 }, 1e-6)
        .match,
    ).toBe(true));
  it("structured differences are emitted", () =>
    expect(
      compareReplayValues({ candidateState: "S1" }, { candidateState: "S4" })
        .differences[0]!.dimension,
    ).toBe("candidateState"));
  it("analytical replay must be non-operational", () =>
    expect(() =>
      assertAnalyticalNonOperational({
        replayType: "ANALYTICAL",
        nonOperational: false,
      }),
    ).toThrow());
  it("analytical label is explicit", () =>
    expect(NON_OPERATIONAL_ANALYTICAL_RESULT).toBe(
      "NON_OPERATIONAL_ANALYTICAL_RESULT",
    ));
});
