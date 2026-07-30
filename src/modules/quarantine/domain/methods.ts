import { createHash } from "crypto";
export function stableHash(v: unknown) {
  return createHash("sha256")
    .update(JSON.stringify(v, Object.keys(v as object).sort()))
    .digest("hex");
}
export function dedupKey(input: {
  zoneId: string;
  triggerType: string;
  referenceTime: Date;
  sourceAnomalyKey?: string;
}) {
  const minute = new Date(
    Math.floor(input.referenceTime.getTime() / 60000) * 60000,
  ).toISOString();
  return `${input.zoneId}:${input.triggerType}:${minute}:${input.sourceAnomalyKey ?? "-"}`;
}
export function persistentKey(a: string, b: string) {
  return [a, b].sort().join(":");
}
