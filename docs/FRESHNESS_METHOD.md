# Freshness Method

Age is `reference_time - represented_time`; submission time is not used. Ages from zero through the configured Very-Fresh boundary are fully fresh. Negative age is retained with `FUTURE_TIME_ANOMALY`. Linear and step decay are implemented, with exponential decay supported as a reference placeholder. Values are bounded to 0–1 and persisted as decimals.
