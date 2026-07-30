import { describe, expect, it } from "vitest";

import {
  ALL_RESEARCH_EPISODES,
  RESEARCH_SCENARIOS,
  validateResearchFixtureCardinality,
} from "../../../prisma/seeds/research/scenario-definitions";

describe("minimum thesis research fixtures", () => {
  it("contains exactly four controlled scenarios and twenty episodes", () => {
    expect(() => validateResearchFixtureCardinality()).not.toThrow();
    expect(RESEARCH_SCENARIOS).toHaveLength(4);
    expect(ALL_RESEARCH_EPISODES).toHaveLength(20);
    expect(RESEARCH_SCENARIOS.map((scenario) => scenario.episodes.length)).toEqual([5, 5, 5, 5]);
  });

  it("uses only Candidate States S1-S4 and never S5", () => {
    const permitted = new Set(["S1", "S2", "S3", "S4"]);
    for (const episode of ALL_RESEARCH_EPISODES) {
      if (episode.expected.candidateState) expect(permitted.has(episode.expected.candidateState)).toBe(true);
      for (const observation of episode.observations) {
        if (observation.state) expect(permitted.has(observation.state)).toBe(true);
      }
    }
  });

  it("covers both operational outcome types", () => {
    const estimates = ALL_RESEARCH_EPISODES.filter((episode) => episode.expected.outcomeType === "ESTIMATE");
    const abstentions = ALL_RESEARCH_EPISODES.filter((episode) => episode.expected.outcomeType === "SAFE_ABSTENTION");
    expect(estimates.length).toBeGreaterThan(0);
    expect(abstentions.length).toBeGreaterThan(0);
    expect(estimates.length + abstentions.length).toBe(20);
  });

  it("contains one prospective Knowledge-use episode and at least three learning-source episodes", () => {
    expect(ALL_RESEARCH_EPISODES.filter((episode) => episode.prospectiveKnowledgeUse)).toHaveLength(1);
    expect(ALL_RESEARCH_EPISODES.filter((episode) => episode.learningSource).length).toBeGreaterThanOrEqual(3);
  });
});
