import { describe, expect, it } from "vitest";
import { classifyGeofence, geometryContains } from "@/modules/contributor";
const polygon = {
  type: "Polygon",
  coordinates: [
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
      [0, 0],
    ],
  ],
};
describe("contributor geofence", () => {
  it("classifies inside", () =>
    expect(
      classifyGeofence(
        {
          facilityId: crypto.randomUUID(),
          latitude: 0.5,
          longitude: 0.5,
          accuracyMeters: 10,
          permissionState: "granted",
          evaluatedAt: new Date().toISOString(),
          manualSelection: false,
        },
        [polygon],
      ).result,
    ).toBe("INSIDE"));
  it("classifies outside", () =>
    expect(geometryContains(polygon, 2, 2)).toBe(false));
  it("manual selection never fabricates success", () =>
    expect(
      classifyGeofence(
        {
          facilityId: crypto.randomUUID(),
          evaluatedAt: new Date().toISOString(),
          manualSelection: true,
        },
        [polygon],
      ).result,
    ).toBe("NOT_ASSESSED"));
});
