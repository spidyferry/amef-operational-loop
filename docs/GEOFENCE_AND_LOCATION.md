# Geofence and Location

The browser Geolocation API is used only for target association. Results are `INSIDE`, `OUTSIDE`, `NEAR_BOUNDARY`, `LOCATION_UNAVAILABLE`, or `NOT_ASSESSED`.

Raw coordinates are evaluated transiently and are not persisted by the Prompt 19 reference implementation. Stored metadata is minimized to result, accuracy, precision class, permission state, evaluated time, association method, and limitations. Manual selection records `NOT_ASSESSED` with `GEOFENCE_NOT_VERIFIED`; it never fabricates geofence success.

GeoJSON Polygon, MultiPolygon, and Point geometry are evaluated without PostGIS. The abstraction can be replaced by a spatial adapter later without changing domain semantics.
