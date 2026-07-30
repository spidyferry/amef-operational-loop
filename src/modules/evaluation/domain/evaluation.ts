export type DecayFunction = "linear" | "step" | "exponential";
export const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
export function freshness(
  ageMs: number,
  veryFreshMs: number,
  horizonMs: number,
  fn: DecayFunction,
) {
  if (ageMs < 0) return { value: 1, anomaly: "FUTURE_TIME_ANOMALY" as const };
  if (ageMs <= veryFreshMs) return { value: 1, anomaly: null };
  if (ageMs >= horizonMs) return { value: 0, anomaly: null };
  const x = (ageMs - veryFreshMs) / (horizonMs - veryFreshMs);
  if (fn === "step") return { value: 0.5, anomaly: null };
  if (fn === "exponential")
    return { value: clamp01(Math.exp(-4 * x)), anomaly: null };
  return { value: clamp01(1 - x), anomaly: null };
}
export function potentialInfluence(
  f: number,
  t: number,
  s: number,
  c: number,
  u: number,
) {
  return clamp01(f) * clamp01(t) * clamp01(s) * clamp01(c) * clamp01(u);
}
