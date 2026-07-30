export function stateForRatio(r: number) {
  if (r <= 0.3) return "S1";
  if (r <= 0.85) return "S2";
  if (r < 1) return "S3";
  return "S4";
}
export function deterministicMock(input: {
  occupied: number;
  capacity?: number;
  confidence?: number;
}) {
  const ratio =
    input.capacity && input.capacity > 0
      ? input.occupied / input.capacity
      : undefined;
  return {
    occupiedEquivalent: input.occupied,
    occupancyRatio: ratio,
    candidateState: ratio === undefined ? undefined : stateForRatio(ratio),
    modelConfidence: input.confidence ?? 0.91,
    vehicleCounts: { CAR: input.occupied },
  };
}
