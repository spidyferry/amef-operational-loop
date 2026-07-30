import {
  ALL_RESEARCH_EPISODES,
  RESEARCH_SCENARIOS,
  validateResearchFixtureCardinality,
} from "../../prisma/seeds/research/scenario-definitions";
import {
  ensureResearchBaseline,
  episodeReferenceTime,
  prisma,
  seedEpisodeObservations,
  writeResearchJson,
} from "./research-common";

async function main(): Promise<void> {
  validateResearchFixtureCardinality();
  const baseline = await ensureResearchBaseline();
  const seededEpisodes = [];

  for (const scenario of RESEARCH_SCENARIOS) {
    console.log(`\n[research-seed] ${scenario.code} — ${scenario.name}`);
    for (const episode of scenario.episodes) {
      const observations = await seedEpisodeObservations(baseline, episode);
      const qualificationCounts = observations.reduce<Record<string, number>>((counts, item) => {
        for (const outcome of item.qualificationOutcomes) {
          counts[outcome] = (counts[outcome] ?? 0) + 1;
        }
        return counts;
      }, {});
      const evidenceCount = observations.reduce((count, item) => count + item.evidenceIds.length, 0);
      const record = {
        scenarioCode: episode.scenarioCode,
        episodeCode: episode.code,
        title: episode.title,
        referenceTime: episodeReferenceTime(baseline.baseTime, episode).toISOString(),
        observationCount: observations.length,
        evidenceCount,
        qualificationCounts,
        observations,
        expected: episode.expected,
        learningSource: episode.learningSource ?? false,
        prospectiveKnowledgeUse: episode.prospectiveKnowledgeUse ?? false,
      };
      seededEpisodes.push(record);
      console.log(
        `[research-seed] ${episode.code}: observations=${record.observationCount}, evidence=${record.evidenceCount}, expected=${episode.expected.outcomeType}${episode.expected.candidateState ? `/${episode.expected.candidateState}` : ""}`,
      );
    }
  }

  const summary = {
    generatedAt: new Date().toISOString(),
    cohortId: baseline.cohortId,
    tenantId: baseline.tenantId,
    facilityId: baseline.facilityId,
    zoneId: baseline.zoneId,
    zoneVersionId: baseline.zoneVersionId,
    baseTime: baseline.baseTime.toISOString(),
    configurationFreezeTime: baseline.configurationFreezeTime.toISOString(),
    scenarioCount: RESEARCH_SCENARIOS.length,
    reasoningEpisodeFixtureCount: ALL_RESEARCH_EPISODES.length,
    observationCount: seededEpisodes.reduce((count, episode) => count + episode.observationCount, 0),
    evidenceCount: seededEpisodes.reduce((count, episode) => count + episode.evidenceCount, 0),
    expectedOutcomeDistribution: {
      ESTIMATE: ALL_RESEARCH_EPISODES.filter((episode) => episode.expected.outcomeType === "ESTIMATE").length,
      SAFE_ABSTENTION: ALL_RESEARCH_EPISODES.filter((episode) => episode.expected.outcomeType === "SAFE_ABSTENTION").length,
    },
    scenarios: RESEARCH_SCENARIOS.map((scenario) => ({
      code: scenario.code,
      name: scenario.name,
      episodeCount: scenario.episodes.length,
      expectedEstimateCount: scenario.episodes.filter((episode) => episode.expected.outcomeType === "ESTIMATE").length,
      expectedSafeAbstentionCount: scenario.episodes.filter((episode) => episode.expected.outcomeType === "SAFE_ABSTENTION").length,
    })),
    episodes: seededEpisodes,
    nextStep: "Run the application lifecycle for each episode; do not insert Evaluation, Reasoning, Estimate, Safe Abstention, or Knowledge directly.",
  };

  const outputPath = await writeResearchJson("research-seed-manifest.json", summary);
  console.log(`\n[research-seed] Complete: ${ALL_RESEARCH_EPISODES.length} minimum episode fixtures across 4 controlled scenarios.`);
  console.log(`[research-seed] Manifest: ${outputPath}`);
}

main()
  .catch((error) => {
    console.error("[research-seed] Failed", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
