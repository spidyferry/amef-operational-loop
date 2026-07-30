import { describe, expect, it } from "vitest";
import { geoJsonGeometrySchema } from "@/modules/zones/domain/geometry";
describe("GeoJSON geometry", () => {
  it("accepts Point", () =>
    expect(
      geoJsonGeometrySchema.parse({ type: "Point", coordinates: [106.8, -6.2] })
        .type,
    ).toBe("Point"));
  it("accepts closed Polygon", () =>
    expect(
      geoJsonGeometrySchema.parse({
        type: "Polygon",
        coordinates: [
          [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 0],
          ],
        ],
      }).type,
    ).toBe("Polygon"));
  it("rejects unclosed Polygon", () =>
    expect(() =>
      geoJsonGeometrySchema.parse({
        type: "Polygon",
        coordinates: [
          [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ],
        ],
      }),
    ).toThrow());
  it("rejects non-finite coordinates", () =>
    expect(() =>
      geoJsonGeometrySchema.parse({
        type: "Point",
        coordinates: [Infinity, 0],
      }),
    ).toThrow());
});
