import {
  ALL_RESEARCH_EPISODES,
  RESEARCH_SCENARIOS,
} from "../../prisma/seeds/research/scenario-definitions";
import { prisma } from "./research-common";
import {
  executeResearchEpisode,
  exportResearchResults,
  loadResearchRuntimeBaseline,
  type EpisodeRunResult,
} from "./research-runner-common";

async function main(): Promise<void> {
  const baseline = await loadResearchRuntimeBaseline();
  const results: EpisodeRunResult[] = [];

  console.log(`[research-runner] Base time: ${baseline.baseTime.toISOString()}`);
  console.log(`[research-runner] Episodes: ${ALL_RESEARCH_EPISODES.length}`);

  for (const scenario of RESEARCH_SCENARIOS) {
    console.log(`\n[research-runner] ${scenario.code} — ${scenario.name}`);
    for (const episode of scenario.episodes) {
      const result = await executeResearchEpisode(baseline, episode);
      results.push(result);
      const expected = `${result.expected.outcomeType}${result.expected.candidateState ? `/${result.expected.candidateState}` : ""}`;
      const actual = `${result.outcome.type}${result.outcome.candidateState ? `/${result.outcome.candidateState}` : ""}`;
      console.log(
        `[research-runner] ${episode.code}: ${result.passed ? "PASS" : "FAIL"} expected=${expected}, actual=${actual}, trace=${result.traceability.complete ? "complete" : "incomplete"}${result.reused ? ", reused" : ""}`,
      );
      if (!result.passed) {
        const failedAssertions = result.assertions.filter((item) => !item.passed).map((item) => item.code).join(", ");
        console.error(`[research-runner] ${episode.code} failed assertions: ${failedAssertions}`);
      }
      if (result.technicalError) console.error(`[research-runner] ${episode.code} technical error: ${result.technicalError}`);
    }
  }

  const outputs = await exportResearchResults(baseline, results);
  const passed = results.filter((result) => result.passed).length;
  const technicalErrors = results.filter((result) => Boolean(result.technicalError)).length;

  console.log(`\n[research-runner] Completed: ${results.length}/${ALL_RESEARCH_EPISODES.length}`);
  console.log(`[research-runner] Episode pass: ${passed}/${results.length}`);
  console.log(`[research-runner] Technical errors: ${technicalErrors}`);
  for (const [name, outputPath] of Object.entries(outputs)) console.log(`[research-runner] ${name}: ${outputPath}`);

  if (technicalErrors > 0) process.exitCode = 2;
  else if (passed !== results.length && process.env.RESEARCH_STRICT_ASSERTIONS === "true") process.exitCode = 1;
}

main()
  .catch((error: unknown) => {
    console.error("[research-runner] Fatal error", error);
    process.exitCode = 2;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
