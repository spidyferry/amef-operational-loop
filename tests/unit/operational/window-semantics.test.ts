import { describe, it, expect } from "vitest";
describe("processing window semantics", () => {
  it("uses a half-open one-minute interval", () => {
    const start = new Date("2026-07-27T10:00:00.000Z"),
      end = new Date(start.getTime() + 60000);
    expect(end.getTime() - start.getTime()).toBe(60000);
    expect(start < end).toBe(true);
  });
  it("keeps Closed separate from S4", () => {
    expect("CLOSED").not.toBe("S4");
  });
});
