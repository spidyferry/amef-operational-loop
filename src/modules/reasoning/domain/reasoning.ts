export const STATES = ["S1", "S2", "S3", "S4"] as const;
export type CandidateState = (typeof STATES)[number];
export type SupportVector = Record<CandidateState, number>;
export const zeroVector = (): SupportVector => ({ S1: 0, S2: 0, S3: 0, S4: 0 });
export function stateForRatio(ratio: number): CandidateState {
  if (ratio <= 0.3) return "S1";
  if (ratio <= 0.85) return "S2";
  if (ratio < 1) return "S3";
  return "S4";
}
export function oneHot(state: CandidateState): SupportVector {
  const v = zeroVector();
  v[state] = 1;
  return v;
}
export function normalizeVector(v: SupportVector): SupportVector {
  const sum = STATES.reduce((a, s) => a + v[s], 0);
  if (sum <= 0) return v;
  return Object.fromEntries(
    STATES.map((s) => [s, v[s] / sum]),
  ) as SupportVector;
}
export function aggregate(
  items: { contribution: number; vector: SupportVector }[],
): SupportVector {
  const out = zeroVector();
  for (const i of items)
    for (const s of STATES) out[s] += i.contribution * i.vector[s];
  return out;
}
export function metrics(v: SupportVector) {
  const total = STATES.reduce((a, s) => a + v[s], 0);
  if (total <= 0)
    return {
      normalized: undefined,
      topState: undefined,
      margin: undefined,
      entropy: undefined,
      tie: false,
    };
  const normalized = normalizeVector(v);
  const ranked = STATES.map((s) => ({ s, v: normalized[s] })).sort(
    (a, b) => b.v - a.v,
  );
  const first = ranked[0],
    second = ranked[1];
  if (!first || !second)
    return {
      normalized,
      topState: undefined,
      margin: undefined,
      entropy: undefined,
      tie: false,
    };
  const tie = Math.abs(first.v - second.v) < 1e-12;
  const entropy =
    -STATES.reduce(
      (a, s) =>
        a + (normalized[s] > 0 ? normalized[s] * Math.log(normalized[s]) : 0),
      0,
    ) / Math.log(4);
  return {
    normalized,
    topState: tie ? undefined : first.s,
    margin: first.v - second.v,
    entropy,
    tie,
  };
}
export function capGroup(values: number[]) {
  const cap = Math.max(0, ...values);
  const sum = values.reduce((a, b) => a + b, 0);
  const factor = sum > cap && sum > 0 ? cap / sum : 1;
  return { cap, allocations: values.map((v) => v * factor) };
}
