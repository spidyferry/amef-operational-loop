import { createHash } from "crypto";
const ranks: Record<string, number> = { S1: 1, S2: 2, S3: 3, S4: 4 };
export function stateDifference(a?: string | null, b?: string | null) {
  if (!a || !b || !ranks[a] || !ranks[b]) return null;
  return ranks[a] - ranks[b];
}
export function validationOutcome(diff: number | null, comparable: string) {
  if (comparable === "NOT_COMPARABLE") return "NOT_COMPARABLE";
  if (comparable === "PARTIALLY_COMPARABLE") return "PARTIALLY_COMPARABLE";
  if (diff === null) return "REFERENCE_INSUFFICIENT";
  const d = Math.abs(diff);
  return d === 0
    ? "AGREEMENT"
    : d === 1
      ? "ADJACENT_STATE_DIFFERENCE"
      : d === 2
        ? "MATERIAL_DIFFERENCE"
        : "SEVERE_DIFFERENCE";
}
export function integrityHash(value: unknown) {
  return createHash("sha256")
    .update(JSON.stringify(value, Object.keys(value as any).sort()))
    .digest("hex");
}
