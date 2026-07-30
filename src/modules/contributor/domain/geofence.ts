import { z } from "zod";

export const geofenceInputSchema = z
  .object({
    facilityId: z.string().uuid(),
    zoneId: z.string().uuid().optional(),
    latitude: z.number().finite().min(-90).max(90).optional(),
    longitude: z.number().finite().min(-180).max(180).optional(),
    accuracyMeters: z.number().finite().nonnegative().max(10000).optional(),
    permissionState: z
      .enum(["granted", "denied", "prompt", "unavailable"])
      .optional(),
    evaluatedAt: z.string().datetime({ offset: true }),
    manualSelection: z.boolean().default(false),
  })
  .superRefine((value, ctx) => {
    if (
      !value.manualSelection &&
      (value.latitude === undefined || value.longitude === undefined)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Coordinates are required unless manual selection is used",
      });
    }
  });

export type GeofenceInput = z.infer<typeof geofenceInputSchema>;
export type GeofenceResult =
  | "INSIDE"
  | "OUTSIDE"
  | "NEAR_BOUNDARY"
  | "LOCATION_UNAVAILABLE"
  | "NOT_ASSESSED";

type Position = [number, number];

function asPosition(value: unknown): Position | null {
  if (!Array.isArray(value) || value.length < 2) return null;
  const x = value[0];
  const y = value[1];
  return typeof x === "number" && typeof y === "number" ? [x, y] : null;
}

function asRing(value: unknown): Position[] {
  if (!Array.isArray(value)) return [];
  return value
    .map(asPosition)
    .filter((point): point is Position => point !== null);
}

function pointInRing(point: Position, ring: Position[]): boolean {
  if (ring.length < 3) return false;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const current = ring[i];
    const previous = ring[j];
    if (!current || !previous) continue;
    const [xi, yi] = current;
    const [xj, yj] = previous;
    const intersects =
      yi > point[1] !== yj > point[1] &&
      point[0] <
        ((xj - xi) * (point[1] - yi)) / (yj - yi || Number.EPSILON) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

export function geometryContains(
  geometry: unknown,
  longitude: number,
  latitude: number,
): boolean {
  if (!geometry || typeof geometry !== "object") return false;
  const g = geometry as { type?: string; coordinates?: unknown };

  if (g.type === "Polygon" && Array.isArray(g.coordinates)) {
    const ring = asRing(g.coordinates[0]);
    return pointInRing([longitude, latitude], ring);
  }

  if (g.type === "MultiPolygon" && Array.isArray(g.coordinates)) {
    return g.coordinates.some((polygon) => {
      if (!Array.isArray(polygon)) return false;
      return pointInRing([longitude, latitude], asRing(polygon[0]));
    });
  }

  if (g.type === "Point") {
    const position = asPosition(g.coordinates);
    if (!position) return false;
    const [x, y] = position;
    return Math.abs(x - longitude) < 0.0002 && Math.abs(y - latitude) < 0.0002;
  }

  return false;
}

export function classifyGeofence(
  input: GeofenceInput,
  geometries: unknown[],
  accuracyThreshold = 100,
): { result: GeofenceResult; limitations: string[] } {
  if (input.manualSelection)
    return {
      result: "NOT_ASSESSED",
      limitations: ["MANUAL_ZONE_SELECTION", "GEOFENCE_NOT_VERIFIED"],
    };
  if (
    input.latitude === undefined ||
    input.longitude === undefined ||
    input.permissionState !== "granted"
  )
    return {
      result: "LOCATION_UNAVAILABLE",
      limitations: ["LOCATION_UNAVAILABLE"],
    };
  const inside = geometries.some((g) =>
    geometryContains(g, input.longitude!, input.latitude!),
  );
  if (inside && (input.accuracyMeters ?? Infinity) <= accuracyThreshold)
    return { result: "INSIDE", limitations: [] };
  if (inside || (input.accuracyMeters ?? 0) > accuracyThreshold)
    return {
      result: "NEAR_BOUNDARY",
      limitations: ["LOCATION_ACCURACY_LIMITED"],
    };
  return { result: "OUTSIDE", limitations: ["OUTSIDE_TARGET_GEOMETRY"] };
}
