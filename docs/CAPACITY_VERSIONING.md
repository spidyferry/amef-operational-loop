# Capacity Versioning

Capacity is stored as `DECIMAL(12,3)` and must be greater than zero. Decimal values are permitted for `CAR_EQUIVALENT_SPACE`; active records are never edited in place. A change creates a new `ZoneCapacityVersion` tied to both stable Zone identity and the represented Zone Version.

Activation supersedes the previous active version and rejects overlapping active intervals. Historical versions retain effective-from/effective-until, approval, activation, source, unit, and supported vehicle classes.
