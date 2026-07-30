type PrismaLike = any;
export class HistoricalStatusService {
  constructor(private db: PrismaLike) {}
  async reconstruct(tenantId: string, zoneId: string, at: Date) {
    const publication = await this.db.publicationRecord.findFirst({
      where: { tenantId, zoneId, publishedAt: { lte: at } },
      orderBy: [
        { referenceTime: "desc" },
        { publishedAt: "desc" },
        { id: "desc" },
      ],
    });
    const mode = await this.db.operationalModeRecord.findFirst({
      where: {
        zoneId,
        effectiveFrom: { lte: at },
        OR: [{ effectiveUntil: null }, { effectiveUntil: { gt: at } }],
      },
      orderBy: { effectiveFrom: "desc" },
    });
    if (!publication)
      return {
        zoneId,
        at,
        noOperationalRecord: true,
        message: "Belum ada hasil operasional AMEF untuk Zona ini.",
        operationalMode: mode?.mode ?? "UNKNOWN",
      };
    const staleThresholdSeconds = 120;
    const ageSeconds = Math.max(
      0,
      Math.floor((at.getTime() - publication.referenceTime.getTime()) / 1000),
    );
    let outcome: any = null;
    if (publication.sourceOutcomeType === "ESTIMATE")
      outcome = await this.db.estimate.findUnique({
        where: { id: publication.sourceOutcomeId },
      });
    else
      outcome = await this.db.safeAbstention.findUnique({
        where: { id: publication.sourceOutcomeId },
      });
    return {
      zoneId,
      at,
      publicationId: publication.id,
      officialOutcome: {
        type: publication.sourceOutcomeType,
        id: publication.sourceOutcomeId,
        candidateState:
          publication.sourceOutcomeType === "ESTIMATE"
            ? outcome?.candidateState
            : null,
      },
      referenceTime: publication.referenceTime,
      ageSeconds,
      stale: ageSeconds >= staleThresholdSeconds,
      operationalMode: mode?.mode ?? publication.operationalMode,
      releaseBaseline: null,
      queryOnly: true,
    };
  }
}
