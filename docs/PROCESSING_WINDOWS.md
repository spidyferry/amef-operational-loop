# Processing Windows

The initial window duration and cadence are 60 seconds. Windows are half-open `[window_start, window_end)`. `reference_time` and `evidence_cutoff` equal `window_end`. A unique Zone and Reference Time key makes creation idempotent. Evidence established after cutoff is excluded and assessed as a late arrival.
