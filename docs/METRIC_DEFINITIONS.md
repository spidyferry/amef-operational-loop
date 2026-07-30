# Metric Definitions

Metrics are versioned through `AnalyticsMetricDefinition`. Ratios store numerator and denominator separately. A denominator of zero produces `noData=true` and `value=null`, never a numeric zero. Candidate-State analytics only use S1-S4. Validation metrics describe agreement against a qualified Validation Reference, not absolute Ground Truth. Trust Projection metrics are contextual projections, not universal producer truth.
