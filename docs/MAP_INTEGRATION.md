# Map Integration

The Prompt 18 reference UI uses a lightweight local SVG geometry renderer over active Zone Version GeoJSON. It requires no API key, proprietary map service, or external tile access and remains usable offline. Polygon, MultiPolygon and Point-derived geometry can be represented; the accessible Zone list remains the authoritative navigation fallback.

A future MapLibre/Leaflet adapter can consume the same public geometry DTO without changing domain semantics. Contributor location and raw Artifact coordinates are never sent to this surface.
