export const COMPARABILITY_OUTCOMES = [
  "COMPARABLE",
  "PARTIALLY_COMPARABLE",
  "NOT_COMPARABLE",
  "COMPARABILITY_TECHNICAL_FAILURE",
] as const;
export const CONFLICT_SEVERITIES = [
  "NONE",
  "LOW",
  "MODERATE",
  "SEVERE",
  "UNKNOWN",
] as const;
export const DEPENDENCY_TYPES = [
  "SAME_ARTIFACT",
  "SAME_CAMERA_STREAM",
  "SAME_MODEL_OUTPUT",
  "COPIED_REPORT",
  "RELAYED_INFORMATION",
  "ESTIMATE_EXPOSURE",
  "SHARED_PHYSICAL_SOURCE",
  "SHARED_UPSTREAM_PROVIDER",
  "DUPLICATE_EQUIVALENT_REPORT",
  "UNKNOWN_DEPENDENCY",
] as const;
export const RELATION_METHOD_VERSION = "relation-analysis-reference-1.0.0";
export const orderedPair = (a: string, b: string) =>
  a < b ? ([a, b] as const) : ([b, a] as const);
export function stateOrdinal(value: unknown): number | null {
  const v =
    typeof value === "string"
      ? value
      : value && typeof value === "object"
        ? String(
            (value as Record<string, unknown>).state ??
              (value as Record<string, unknown>).value ??
              "",
          )
        : "";
  return ({ S1: 1, S2: 2, S3: 3, S4: 4 } as Record<string, number>)[v] ?? null;
}
export function conflictSeverity(
  left: unknown,
  right: unknown,
): "NONE" | "LOW" | "MODERATE" | "SEVERE" | "UNKNOWN" {
  const a = stateOrdinal(left),
    b = stateOrdinal(right);
  if (a === null || b === null) return "UNKNOWN";
  const d = Math.abs(a - b);
  return d === 0 ? "NONE" : d === 1 ? "LOW" : d === 2 ? "MODERATE" : "SEVERE";
}
