# Fusion Method

Each Evidence is translated to an S1–S4 support vector. Supported reference translations are categorical one-hot, occupancy ratio, numeric count using active Capacity, and probabilistic support. Aggregate support is `A(s)=sum(E_i*q_i(s))`. Normalization occurs only when total support is positive; zero support is not replaced by a uniform distribution.
