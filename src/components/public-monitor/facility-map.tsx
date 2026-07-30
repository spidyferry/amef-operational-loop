"use client";
import Link from "next/link";

type Point = [number, number];

function points(geometry: any): Point[] {
  if (!geometry) return [];
  const raw =
    geometry.type === "Point"
      ? [geometry.coordinates]
      : geometry.type === "Polygon"
        ? geometry.coordinates?.[0]
        : geometry.type === "MultiPolygon"
          ? geometry.coordinates?.[0]?.[0]
          : [];
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (p: unknown): p is Point =>
      Array.isArray(p) && typeof p[0] === "number" && typeof p[1] === "number",
  );
}

export function FacilityMap({
  facilityId,
  zones,
}: {
  facilityId: string;
  zones: any[];
}) {
  const entries = zones
    .map((zone) => ({ zone, points: points(zone.zone_version?.geometry) }))
    .filter((entry) => entry.points.length > 0);
  if (!entries.length)
    return (
      <div
        className="rounded-lg border bg-muted/30 p-6 text-sm text-muted-foreground"
        role="img"
        aria-label="Facility map fallback"
      >
        Geometry belum tersedia. Gunakan daftar Zone yang dapat diakses di
        bawah.
      </div>
    );
  const flat = entries.flatMap((e) => e.points);
  const xs = flat.map(([x]) => x);
  const ys = flat.map(([, y]) => y);
  const minX = Math.min(...xs),
    maxX = Math.max(...xs),
    minY = Math.min(...ys),
    maxY = Math.max(...ys);
  const dx = maxX - minX || 1,
    dy = maxY - minY || 1;
  const project = ([x, y]: Point): Point => [
    20 + ((x - minX) / dx) * 560,
    280 - ((y - minY) / dy) * 260,
  ];
  return (
    <div className="overflow-hidden rounded-lg border bg-muted/20">
      <svg
        viewBox="0 0 600 300"
        className="h-auto w-full"
        role="img"
        aria-labelledby="facility-map-title"
      >
        <title id="facility-map-title">Diagram Zone Facility</title>
        {entries.map(({ zone, points }) => {
          const projected = points.map(project);
          const polygon = projected.map((p) => p.join(",")).join(" ");
          const centre = projected.reduce<Point>(
            (a, p) => [
              a[0] + p[0] / projected.length,
              a[1] + p[1] / projected.length,
            ],
            [0, 0],
          );
          return (
            <Link
              key={zone.id}
              href={`/facilities/${facilityId}/zones/${zone.id}`}
              aria-label={`Buka ${zone.name}`}
            >
              <polygon
                points={polygon}
                fill="currentColor"
                fillOpacity="0.12"
                stroke="currentColor"
                strokeWidth="2"
                className="text-primary"
              />
              <text
                x={centre[0]}
                y={centre[1]}
                textAnchor="middle"
                className="fill-foreground text-[12px] font-semibold"
              >
                {zone.name}
              </text>
            </Link>
          );
        })}
      </svg>
      <p className="border-t p-2 text-xs text-muted-foreground">
        Diagram lokal tanpa API key. Daftar Zone di bawah adalah fallback
        aksesibel dan sumber navigasi utama.
      </p>
    </div>
  );
}
