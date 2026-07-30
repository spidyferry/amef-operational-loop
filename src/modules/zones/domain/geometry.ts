import { z } from "zod";

const finite = z.number().finite();
const position = z.tuple([finite, finite]).rest(finite);
const point = z.object({ type: z.literal("Point"), coordinates: position });
const ring = z
  .array(position)
  .min(4)
  .superRefine((coords, ctx) => {
    const first = coords[0];
    const last = coords[coords.length - 1];
    if (
      !first ||
      !last ||
      first.length !== last.length ||
      first.some((v, i) => v !== last[i])
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Polygon ring must be closed",
      });
    }
  });
const polygon = z.object({
  type: z.literal("Polygon"),
  coordinates: z.array(ring).min(1),
});
const multiPolygon = z.object({
  type: z.literal("MultiPolygon"),
  coordinates: z.array(z.array(ring).min(1)).min(1),
});

export const geoJsonGeometrySchema = z.discriminatedUnion("type", [
  point,
  polygon,
  multiPolygon,
]);
export type SupportedGeometry = z.infer<typeof geoJsonGeometrySchema>;

export interface GeometryEngine {
  validate(input: unknown): SupportedGeometry;
}

export class ZodGeometryEngine implements GeometryEngine {
  validate(input: unknown): SupportedGeometry {
    return geoJsonGeometrySchema.parse(input);
  }
}
