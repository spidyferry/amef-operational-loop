type Conflict = {
  id: string;
  leftEvidenceId: string;
  rightEvidenceId: string;
  severity: string;
};
type Dependency = {
  id: string;
  leftEvidenceId: string;
  rightEvidenceId: string;
  dependencyType: string;
  confidence: unknown;
};
export function EvidenceRelationGraph({
  conflicts,
  dependencies,
}: {
  conflicts: Conflict[];
  dependencies: Dependency[];
}) {
  const ids = [
    ...new Set([
      ...conflicts.flatMap((x) => [x.leftEvidenceId, x.rightEvidenceId]),
      ...dependencies.flatMap((x) => [x.leftEvidenceId, x.rightEvidenceId]),
    ]),
  ];
  const width = 760,
    height = Math.max(280, ids.length * 72);
  const points = new Map(
    ids.map((id, i) => [
      id,
      { x: i % 2 ? 590 : 170, y: 70 + Math.floor(i / 2) * 110 },
    ]),
  );
  return (
    <div className="overflow-x-auto rounded border bg-background p-2">
      <svg
        role="img"
        aria-label="Evidence relation graph"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
      >
        {dependencies.map((d) => {
          const a = points.get(d.leftEvidenceId),
            b = points.get(d.rightEvidenceId);
          return a && b ? (
            <g key={`d-${d.id}`}>
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="currentColor"
                strokeDasharray="8 5"
              />
              <text
                x={(a.x + b.x) / 2}
                y={(a.y + b.y) / 2 - 6}
                textAnchor="middle"
                fontSize="11"
              >
                {d.dependencyType}
              </text>
            </g>
          ) : null;
        })}
        {conflicts.map((c) => {
          const a = points.get(c.leftEvidenceId),
            b = points.get(c.rightEvidenceId);
          return a && b ? (
            <g key={`c-${c.id}`}>
              <line
                x1={a.x}
                y1={a.y + 10}
                x2={b.x}
                y2={b.y + 10}
                stroke="currentColor"
                strokeWidth="3"
              />
              <text
                x={(a.x + b.x) / 2}
                y={(a.y + b.y) / 2 + 24}
                textAnchor="middle"
                fontSize="11"
              >
                Conflict: {c.severity}
              </text>
            </g>
          ) : null;
        })}
        {ids.map((id) => {
          const p = points.get(id)!;
          return (
            <g key={id}>
              <rect
                x={p.x - 130}
                y={p.y - 28}
                width="260"
                height="56"
                rx="10"
                fill="none"
                stroke="currentColor"
              />
              <text x={p.x} y={p.y - 3} textAnchor="middle" fontSize="12">
                Evidence
              </text>
              <text x={p.x} y={p.y + 15} textAnchor="middle" fontSize="10">
                {id}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
