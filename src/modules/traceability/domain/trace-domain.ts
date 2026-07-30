import { createHash } from "node:crypto";

export const TRACE_EDGE_TYPES = [
  "DERIVED_FROM",
  "QUALIFIED_FROM",
  "ESTABLISHED_BY",
  "EVALUATED_IN",
  "INCLUDED_IN",
  "EXCLUDED_FROM",
  "CONTRIBUTED_TO",
  "GROUPED_WITH",
  "CONFLICTS_WITH",
  "DEPENDS_ON",
  "PRODUCED_BY",
  "PUBLISHED_AS",
  "VALIDATED_BY",
  "LEARNED_FROM",
  "SUPERSEDES",
  "USES_KNOWLEDGE",
  "USES_CONFIGURATION",
  "USES_METHOD",
  "USES_ARTIFACT",
  "USES_MODEL",
  "USES_CAPACITY",
  "USES_ZONE_VERSION",
  "CORRECTS",
  "WITHDRAWS",
  "TRIGGERED",
  "RESOLVED_BY",
] as const;
export const NON_OPERATIONAL_ANALYTICAL_RESULT =
  "NON_OPERATIONAL_ANALYTICAL_RESULT" as const;

export function canonicalize(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(",")}]`;
  const object = value as Record<string, unknown>;
  return `{${Object.keys(object)
    .sort()
    .map((k) => `${JSON.stringify(k)}:${canonicalize(object[k])}`)
    .join(",")}}`;
}
export function integrityHash(
  value: unknown,
  previousHash?: string | null,
): string {
  return createHash("sha256")
    .update(`${previousHash ?? "GENESIS"}\n${canonicalize(value)}`)
    .digest("hex");
}
export function compareReplayValues(
  historical: Record<string, unknown>,
  replay: Record<string, unknown>,
  tolerance = 1e-8,
) {
  const dimensions = Array.from(
    new Set([...Object.keys(historical), ...Object.keys(replay)]),
  ).sort();
  const differences = dimensions.flatMap((dimension) => {
    const a = historical[dimension],
      b = replay[dimension];
    if (typeof a === "number" && typeof b === "number") {
      if (Math.abs(a - b) <= tolerance) return [];
    } else if (canonicalize(a) === canonicalize(b)) return [];
    return [
      {
        dimension,
        historicalValue: a ?? null,
        replayValue: b ?? null,
        differenceType: "VALUE_MISMATCH",
        materiality: "MATERIAL",
        explanation: `Replay value differs for ${dimension}.`,
      },
    ];
  });
  return {
    match: differences.length === 0,
    comparedFields: dimensions.length,
    differences,
  };
}
export function assertAnalyticalNonOperational(value: {
  replayType: string;
  nonOperational: boolean;
}) {
  if (value.replayType === "ANALYTICAL" && !value.nonOperational)
    throw new Error("ANALYTICAL_REPLAY_MUST_BE_NON_OPERATIONAL");
}
