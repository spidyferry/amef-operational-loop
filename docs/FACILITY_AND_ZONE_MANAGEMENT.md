# Facility and Zone Management

Prompt 06 adds tenant-scoped administrative management for Facility and Parking Zone. Facility uses a stable UUID identity plus tenant-unique code and supports ACTIVE/DISABLED lifecycle without destructive deletion. Parking Zone keeps a stable identity while physical and descriptive changes are represented by immutable `ZoneVersion` records.

Zone versions support DRAFT, APPROVED, SCHEDULED, ACTIVE, SUPERSEDED, and RETIRED states. Approval and activation timestamps are recorded separately from represented effective time. Geometry is GeoJSON-compatible and validated in the domain through a `GeometryEngine` abstraction; the current implementation uses Zod and does not depend on PostGIS.
